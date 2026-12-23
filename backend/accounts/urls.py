
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    AddressDetailView,
    AddressListCreateView,
    CurrentUserView,
    SendEmailOTPView,
    VerifyEmailOTPView,
)

urlpatterns = [
    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),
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
