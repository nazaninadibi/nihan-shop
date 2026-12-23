
from rest_framework import serializers

from .models import Conversation, Message, MessageRead


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(
        source='sender.username',
        read_only=True
    )

    class Meta:
        model = Message
        fields = (
            'id',
            'conversation',
            'sender',
            'sender_name',
            'content',
            'created_at',
        )
        read_only_fields = (
            'id',
            'conversation',
            'sender',
            'sender_name',
            'created_at',
        )


class ConversationSerializer(serializers.ModelSerializer):
    participants_names = serializers.StringRelatedField(
        source='participants',
        many=True,
        read_only=True
    )

    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = (
            'id',
            'conversation_type',
            'title',
            'participants',
            'participants_names',
            'created_by',
            'created_at',
            'updated_at',
            'last_message',
        )
        read_only_fields = (
            'id',
            'created_by',
            'created_at',
            'updated_at',
            'last_message',
        )

    def get_last_message(self, obj):
        message = obj.messages.order_by('-created_at').first()
        if message:
            return MessageSerializer(message).data
        return None


class MessageReadSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageRead
        fields = ('id', 'message', 'user', 'read_at')
        read_only_fields = ('id', 'user', 'read_at')
