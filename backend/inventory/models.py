from django.conf import settings
from django.db import models
from django.db.models import Q


class InventoryMovement(models.Model):

    class MovementType(models.TextChoices):
        IN = 'in', 'ورود به انبار'
        OUT = 'out', 'خروج از انبار'
        SALE = 'sale', 'فروش'
        ADJUSTMENT = 'adjustment', 'اصلاح موجودی'

    product = models.ForeignKey(
        'products.Product',
        on_delete=models.PROTECT,
        related_name='inventory_movements',
        null=True,
        blank=True,
        verbose_name='محصول'
    )

    variant = models.ForeignKey(
        'products.ProductVariant',
        on_delete=models.PROTECT,
        related_name='inventory_movements',
        null=True,
        blank=True,
        verbose_name='تنوع محصول'
    )

    movement_type = models.CharField(
        max_length=20,
        choices=MovementType.choices,
        verbose_name='نوع گردش'
    )

    quantity = models.PositiveIntegerField(
        verbose_name='تعداد'
    )

    stock_before = models.PositiveIntegerField(
        verbose_name='موجودی قبل'
    )

    stock_after = models.PositiveIntegerField(
        verbose_name='موجودی بعد'
    )

    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name='inventory_movements',
        null=True,
        blank=True,
        verbose_name='ثبت‌کننده'
    )

    order = models.ForeignKey(
        'orders.Order',
        on_delete=models.PROTECT,
        related_name='inventory_movements',
        null=True,
        blank=True,
        verbose_name='سفارش مرتبط'
    )

    reason = models.TextField(
        blank=True,
        default='',
        verbose_name='توضیحات'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='تاریخ ثبت'
    )

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'گردش موجودی'
        verbose_name_plural = 'گردش موجودی'

        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(product__isnull=False, variant__isnull=True)
                    | Q(product__isnull=True, variant__isnull=False)
                ),
                name='inventory_exactly_one_item'
            ),
            models.CheckConstraint(
                condition=Q(quantity__gt=0),
                name='inventory_quantity_positive'
            ),
        ]

    def __str__(self):
        item = self.variant or self.product
        return f'{self.get_movement_type_display()} - {item} - {self.quantity}'