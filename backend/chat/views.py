
from django.contrib.auth import get_user_model
from rest_framework import permissions, status, viewsets
from rest_framework.authentication import SessionAuthentication
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework_simplejwt.authentication import JWTAuthentication

from .models import Conversation, MessageRead
from .serializers import ConversationSerializer, MessageSerializer

User = get_user_model()


class IsStaffUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )


class ConversationViewSet(viewsets.ModelViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [IsStaffUser]
    authentication_classes = [JWTAuthentication, SessionAuthentication]

    def get_queryset(self):
        return (
            Conversation.objects
            .filter(participants=self.request.user)
            .prefetch_related('participants', 'messages')
            .distinct()
        )

    def perform_create(self, serializer):
        participants = serializer.validated_data.get('participants')

        if not participants or self.request.user not in participants:
            raise PermissionDenied(
                'ایجادکننده باید یکی از اعضای گفتگو باشد.'
            )

        if any(not user.is_staff for user in participants):
            raise PermissionDenied(
                'گفتگو فقط بین مدیران و کارکنان مجاز است.'
            )

        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=['get'], url_path='staff')
    def staff(self, request):
        staff_users = User.objects.filter(
            is_staff=True,
            is_active=True
        ).order_by('username')

        data = [
            {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role,
            }
            for user in staff_users
        ]

        return Response(data)

    @action(detail=True, methods=['get', 'post'])
    def messages(self, request, pk=None):
        conversation = self.get_object()

        if request.method == 'GET':
            messages = conversation.messages.select_related('sender')
            serializer = MessageSerializer(messages, many=True)
            return Response(serializer.data)

        serializer = MessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        message = serializer.save(
            conversation=conversation,
            sender=request.user
        )

        return Response(
            MessageSerializer(message).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        conversation = self.get_object()

        unread_messages = conversation.messages.exclude(
            sender=request.user
        ).exclude(
            read_receipts__user=request.user
        )

        MessageRead.objects.bulk_create(
            [
                MessageRead(message=message, user=request.user)
                for message in unread_messages
            ],
            ignore_conflicts=True
        )

        return Response({'detail': 'پیام‌ها خوانده شدند.'})
