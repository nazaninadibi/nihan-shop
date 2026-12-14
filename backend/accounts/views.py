
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated

from .models import Address
from .serializers import RegisterSerializer, AddressSerializer

from rest_framework.views import APIView
from rest_framework.response import Response


import secrets
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import EmailOTP

from django.contrib.auth.hashers import check_password
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken

from django.db import transaction


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class AddressListCreateView(generics.ListCreateAPIView):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AddressDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
            "phone": request.user.phone,
            "role": request.user.role,
        })


User = get_user_model()


class SendEmailOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        purpose = request.data.get("purpose", "").strip()

        first_name = request.data.get("first_name", "").strip()
        last_name = request.data.get("last_name", "").strip()

        if not email or purpose not in ["register", "login"]:
            return Response(
                {"detail": "اطلاعات واردشده معتبر نیست."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        from django.core.validators import validate_email
        from django.core.exceptions import ValidationError

        try:
            validate_email(email)
        except ValidationError:
            return Response(
                {"detail": "فرمت ایمیل معتبر نیست."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(email__iexact=email).first()

        if purpose == "register":
            if user:
                return Response(
                    {"detail": "این ایمیل قبلاً ثبت شده است. وارد بخش ورود شوید."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if not first_name or not last_name:
                return Response(
                    {"detail": "نام و نام خانوادگی الزامی است."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        elif purpose == "login" and not user:
            return Response(
                {"detail": "حسابی با این ایمیل پیدا نشد. ابتدا ثبت‌نام کنید."},
                status=status.HTTP_404_NOT_FOUND,
            )

        recent_otp = EmailOTP.objects.filter(
            email__iexact=email,
            purpose=purpose,
            is_used=False,
            created_at__gte=timezone.now() - timedelta(seconds=60),
        ).exists()

        if recent_otp:
            return Response(
                {"detail": "لطفاً یک دقیقه برای دریافت کد جدید صبر کنید."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        EmailOTP.objects.filter(
            email__iexact=email,
            purpose=purpose,
            is_used=False,
        ).update(is_used=True)

        code = str(secrets.randbelow(900000) + 100000)

        EmailOTP.objects.create(
            email=email,
            code_hash=make_password(code),
            purpose=purpose,
            first_name=first_name if purpose == "register" else "",
            last_name=last_name if purpose == "register" else "",
            expires_at=timezone.now() + timedelta(minutes=5),
        )

        send_mail(
            subject="کد تأیید نیهان",
            message=f"کد تأیید شما: {code}\nاین کد تا ۵ دقیقه اعتبار دارد.",
            from_email=None,
            recipient_list=[email],
            fail_silently=False,
        )

        return Response({
            "detail": "کد تأیید با موفقیت ارسال شد."
        })


class VerifyEmailOTPView(APIView):
    permission_classes = [AllowAny]

    @transaction.atomic

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        code = request.data.get("code", "").strip()
        purpose = request.data.get("purpose", "").strip()

        if not email or not code or purpose not in ["register", "login"]:
            return Response(
                {"detail": "اطلاعات واردشده معتبر نیست."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(code) != 6 or not code.isdigit():
            return Response(
                {"detail": "کد تأیید باید ۶ رقم باشد."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp = EmailOTP.objects.select_for_update().filter(
            email__iexact=email,
            purpose=purpose,
            is_used=False,
        ).order_by("-created_at").first()

        if not otp:
            return Response(
                {"detail": "کد تأیید معتبر نیست یا قبلاً استفاده شده است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if otp.expires_at <= timezone.now():
            otp.is_used = True
            otp.save(update_fields=["is_used"])

            return Response(
                {"detail": "مهلت استفاده از کد به پایان رسیده است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if otp.attempts >= 5:
            otp.is_used = True
            otp.save(update_fields=["is_used"])

            return Response(
                {"detail": "تعداد تلاش‌های مجاز تمام شده است. کد جدید درخواست کنید."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not check_password(code, otp.code_hash):
            otp.attempts += 1

            if otp.attempts >= 5:
                otp.is_used = True

            otp.save(update_fields=["attempts", "is_used"])

            return Response(
                {"detail": "کد واردشده صحیح نیست."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(email__iexact=email).first()

        if purpose == "register":
            if user:
                return Response(
                    {"detail": "این ایمیل قبلاً ثبت شده است. از بخش ورود استفاده کنید."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            user = User.objects.create_user(
                username=email,
                email=email,
                first_name=otp.first_name,
                last_name=otp.last_name,
            )
            user.set_unusable_password()
            user.save(update_fields=["password"])

        elif purpose == "login":
            if not user:
                return Response(
                    {"detail": "حسابی با این ایمیل پیدا نشد. ابتدا ثبت‌نام کنید."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            if not user.is_active:
                return Response(
                    {"detail": "حساب کاربری شما غیرفعال است."},
                    status=status.HTTP_403_FORBIDDEN,
                )

        otp.is_used = True
        otp.save(update_fields=["is_used"])

        refresh = RefreshToken.for_user(user)

        return Response({
            "detail": "ورود با موفقیت انجام شد.",
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
            },
        })
