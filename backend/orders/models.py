from django.db import models
from django.conf import settings

from products.models import Product , ProductVariant


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('shipped', 'Shipped'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='orders'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    address = models.ForeignKey(
        'accounts.Address',
        on_delete=models.PROTECT,
        related_name= 'orders',
        null= True,
        blank= True,
        )

    created_at = models.DateTimeField(
        auto_now_add=True
    )


    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f'Order #{self.id}'


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name='order_items'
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
        decimal_places=2
    )

    quantity = models.PositiveIntegerField()

    def __str__(self):
        return f'{self.product.name} - {self.quantity}'

    @property
    def total_price(self):
        return self.product_price * self.quantity

#درگاه پرداخت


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

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Payment #{self.pk} - Order #{self.order_id}'
