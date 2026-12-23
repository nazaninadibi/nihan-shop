from django.urls import path

from .views import (
    CreateOrderView,
    MockPaymentCompleteView,
    OrderDatailView,
    OrderListView,
    PaymentDetailView,
    StartPaymentView,
)

urlpatterns = [
    path('create/', CreateOrderView.as_view(),name='create-order'),
    path('',OrderListView.as_view(),name='order-list'),
    path('<int:pk>/payments/',PaymentDetailView.as_view(),name='payment-detail'),
    path('<int:pk>/payments/start/',StartPaymentView.as_view(),name='start-payment'),
    path('<int:pk>/',OrderDatailView.as_view(),name='order-detail'),
    path(
    '<int:pk>/payments/mock-complete/',MockPaymentCompleteView.as_view(),
    name='mock-payment-complete'),
]