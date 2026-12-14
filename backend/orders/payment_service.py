
from abc import ABC, abstractmethod
from dataclasses import dataclass


class PaymentGateway(ABC):
    """رابط عمومی درگاه پرداخت."""

    @abstractmethod
    def create_payment(self, payment):
        raise NotImplementedError

    @abstractmethod
    def verify_payment(self, payment, callback_data):
        raise NotImplementedError


@dataclass
class PaymentStartResult:
    success: bool
    payment_url: str = ''
    authority: str = ''
    message: str = ''


@dataclass
class PaymentVerifyResult:
    success: bool
    transaction_id: str = ''
    message: str = ''


class PaymentGatewayError(Exception):
    """خطای عمومی درگاه پرداخت."""
    pass


class MockPaymentGateway(PaymentGateway):
    """درگاه آزمایشی مخصوص محیط توسعه."""

    def create_payment(self, payment):
        return PaymentStartResult(
            success=True,
            payment_url=(
                f'/api/orders/{payment.order_id}/payments/mock-complete/'
            ),
            authority=f'MOCK-{payment.pk}',
            message='Mock payment started.'
        )

    def verify_payment(self, payment, callback_data):
        success = callback_data.get('success') is True

        return PaymentVerifyResult(
            success=success,
            transaction_id=(
                f'MOCK-TXN-{payment.pk}' if success else ''
            ),
            message=(
                'Mock payment successful.'
                if success else 'Mock payment failed.'
            )
        )



def get_payment_gateway(gateway_name=None):
    if gateway_name in (None, '', 'mock'):
        return MockPaymentGateway()

    raise PaymentGatewayError(
        'The requested payment gateway is not configured.'
    )