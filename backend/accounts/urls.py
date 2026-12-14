
from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import (
    RegisterView,
    AddressListCreateView,
    AddressDetailView,
    CurrentUserView,
    SendEmailOTPView,
    VerifyEmailOTPView
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    path(
        "addresses/",
        AddressListCreateView.as_view(),
        name="address-list-create",
    ),
    path(
        "addresses/<int:pk>/",
        AddressDetailView.as_view(),
        name="address-detail",
    ),
    path(
        "me/",
        CurrentUserView.as_view(),
        name="current-user",
    ),
    path(
        "send-otp/",
        SendEmailOTPView.as_view(),
        name="send-email-otp",
    ),
    path(
        "verify-otp/",
        VerifyEmailOTPView.as_view(),
        name="verify-email-otp",
    ),
]
