from django.contrib import admin
from .models import Order,OrderItem,Payment

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'user',
        'total_price_display',
        'status',
        'created_at',
        'updated_at'
    )
    list_filter = (
        'status',
        'created_at',
    )
    search_fields = (
        'user__username',
        'user__email',
    )
    ordering = (
        '-created_at',
    )

    def total_price_display(self, obj):
        return sum(
            item.total_price
            for item in obj.items.all()
        )

    total_price_display.short_description = 'Total Price'

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'order',
        'product',
        'product_price',
        'quantity',
        'total_price_display',
    )

    search_fields = (
        'product__name',
    )

    def total_price_display(self, obj):
        return obj.total_price

    total_price_display.short_description = 'Total Price'

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'order',
        'amount',
        'status',
        'gateway',
        'gateway_transaction_id',
        'created_at',
    )

    list_filter = (
        'status',
        'gateway',
        'created_at',
    )

    search_fields = (
        'order__id',
        'gateway_transaction_id',
        'authority',
    )

    ordering = ('-created_at',)
