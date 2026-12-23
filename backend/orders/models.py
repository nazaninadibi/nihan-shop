
from django.conf import settings
from django.db import models

from products.models import Product, ProductVariant


class Order(models.Model):

    STATUS_CHOICES = [
        ('pending', 'در انتظار پرداخت'),
        ('paid', 'پرداخت‌شده'),
        ('shipped', 'ارسال‌شده'),
        ('completed', 'تکمیل‌شده'),
        ('cancelled', 'لغوشده'),
    ]

    SMS_STATUS_CHOICES = [
        ('not_sent', 'ارسال‌نشده'),
        ('pending', 'در انتظار اتصال پنل پیامکی'),
        ('sent', 'ارسال‌شده'),
        ('failed', 'ارسال ناموفق'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='orders',
        verbose_name='مشتری'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        verbose_name='وضعیت سفارش'
    )

    address = models.ForeignKey(
        'accounts.Address',
        on_delete=models.PROTECT,
        related_name='orders',
        null=True,
        blank=True,
        verbose_name='نشانی سفارش'
    )

    # اطلاعات ارسال
    shipping_method = models.CharField(
        max_length=100,
        blank=True,
        default='',
        verbose_name='روش ارسال'
    )

    tracking_number = models.CharField(
        max_length=100,
        blank=True,
        default='',
        verbose_name='کد رهگیری'
    )

    shipped_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='تاریخ ارسال'
    )

    # اطلاعات لغو سفارش
    cancellation_reason = models.TextField(
        blank=True,
        default='',
        verbose_name='دلیل لغو سفارش'
    )

    cancellation_message = models.TextField(
        blank=True,
        default='',
        verbose_name='متن پیام به مشتری'
    )

    sms_status = models.CharField(
        max_length=20,
        choices=SMS_STATUS_CHOICES,
        default='not_sent',
        verbose_name='وضعیت پیامک'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='تاریخ ثبت'
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='آخرین به‌روزرسانی'
    )

    class Meta:
        permissions = [
            (
                'manage_order_status',
                'Can manage order status',
            ),
            (
                'manage_shipping',
                'Can manage shipping details',
            ),
            (
                'manage_cancellation',
                'Can manage order cancellation',
            ),
            (
                'view_customer_contact',
                'Can view customer contact information',
            ),
        ]

    def __str__(self):
        return f'سفارش شماره {self.id}'


class OrderItem(models.Model):

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name='سفارش'
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name='order_items',
        verbose_name='محصول'
    )

    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.PROTECT,
        related_name='order_items',
        null=True,
        blank=True,
        verbose_name='تنوع محصول'
    )

    product_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name='قیمت محصول'
    )

    quantity = models.PositiveIntegerField(
        verbose_name='تعداد'
    )

    def __str__(self):
        return f'{self.product.name} - {self.quantity}'

    @property
    def total_price(self):
        return self.product_price * self.quantity


class Payment(models.Model):

    STATUS_CHOICES = [
        ('pending', 'در انتظار پرداخت'),
        ('successful', 'پرداخت موفق'),
        ('failed', 'پرداخت ناموفق'),
    ]

    GATEWAY_CHOICES = [
        ('', 'انتخاب نشده'),
        ('zarinpal', 'زرین‌پال'),
        ('nextpay', 'نکست‌پی'),
        ('other', 'سایر'),
    ]

    order = models.ForeignKey(
        'Order',
        on_delete=models.PROTECT,
        related_name='payments',
        verbose_name='سفارش'
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name='مبلغ پرداخت'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        verbose_name='وضعیت پرداخت'
    )

    gateway = models.CharField(
        max_length=30,
        choices=GATEWAY_CHOICES,
        blank=True,
        default='',
        verbose_name='درگاه پرداخت'
    )

    authority = models.CharField(
        max_length=100,
        blank=True,
        default='',
        verbose_name='شناسه درخواست درگاه'
    )

    gateway_transaction_id = models.CharField(
        max_length=100,
        blank=True,
        default='',
        verbose_name='شناسه تراکنش درگاه'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='تاریخ ثبت'
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='آخرین به‌روزرسانی'
    )

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'پرداخت'
        verbose_name_plural = 'پرداخت‌ها'

    def __str__(self):
        return f'پرداخت {self.pk} - سفارش {self.order_id}'
