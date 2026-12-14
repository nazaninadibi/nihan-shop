from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend


class AdminEmailBackend(ModelBackend):
    """
    ورود به پنل مدیریت با ایمیل و رمز عبور.
    حساب باید فعال و دارای دسترسی staff باشد.
    """

    def authenticate(
        self,
        request,
        username=None,
        password=None,
        **kwargs,
    ):
        email = kwargs.get("email") or username

        if not email or not password:
            return None

        User = get_user_model()

        users = User.objects.filter(
            email__iexact=email.strip(),
            is_staff=True,
            is_active=True,
        )

        # اگر ایمیل به بیش از یک حساب تعلق داشته باشد،
        # ورود را رد می‌کنیم تا حساب اشتباهی انتخاب نشود.
        if users.count() != 1:
            return None

        user = users.first()

        if user.check_password(password) and self.user_can_authenticate(user):
            return user

        return None