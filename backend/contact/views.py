from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ContactMessage


class ContactMessageView(APIView):

    def post(self, request):
        name = request.data.get("name")
        email = request.data.get("email")
        subject = request.data.get("subject")
        messege = request.data.get("messege")

        if not name or not email or not subject or not messege:
            return Response(
                {"error": "تمام فیلدها الزامی هستند."},
                status=status.HTTP_400_BAD_REQUEST
            )

        contact_message = ContactMessage.objects.create(
            name=name,
            email=email,
            subject=subject,
            messege=messege
        )

        return Response(
            {
                "message": "پیام شما با موفقیت ثبت شد.",
                "id": contact_message.id
            },
            status=status.HTTP_201_CREATED
        )
