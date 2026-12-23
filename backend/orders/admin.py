
from django.contrib import admin
from django.core.exceptions import PermissionDenied

from .models import Order, OrderItem, Payment


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    show_change_link = False

    fields = (
        "product",
        "variant",
        "product_price",
        "quantity",
        "total_price_display",
    )

    readonly_fields = (
        "product",
        "variant",
        "product_price",
        "quantity",
        "total_price_display",
    )

    def has_add_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    @admin.display(description="مبلغ کل")
    def total_price_display(self, obj):
        return obj.total_price


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "total_price_display",
        "status",
        "shipping_method",
        "tracking_number",
        "sms_status",
        "created_at",
    )

    list_filter = (
        "status",
        "sms_status",
        "created_at",
    )

    search_fields = (
        "user__username",
        "user__email",
        "user__phone",
        "tracking_number",
    )

    ordering = ("-created_at",)
    list_per_page = 25

    inlines = (OrderItemInline,)

    fieldsets = (
        ("اطلاعات سفارش", {
            "fields": (
                "user",
                "address",
                "status",
                "created_at",
                "updated_at",
            )
        }),
        ("اطلاعات ارسال", {
            "fields": (
                "shipping_method",
                "tracking_number",
                "shipped_at",
            )
        }),
        ("اطلاعات لغو سفارش", {
            "fields": (
                "cancellation_reason",
                "cancellation_message",
            )
        }),
        ("وضعیت پیامک", {
            "fields": ("sms_status",)
        }),
    )

    base_readonly_fields = (
        "user",
        "address",
        "created_at",
        "updated_at",
        "sms_status",
    )

    status_fields = ("status",)

    shipping_fields = (
        "shipping_method",
        "tracking_number",
        "shipped_at",
    )

    cancellation_fields = (
        "cancellation_reason",
        "cancellation_message",
    )

    custom_permissions = (
        "orders.manage_order_status",
        "orders.manage_shipping",
        "orders.manage_cancellation",
        "orders.view_customer_contact",
    )

    def has_module_permission(self, request):
        return self.has_view_permission(request)

    def has_view_permission(self, request, obj=None):
        user = request.user

        return (
            user.is_superuser
            or user.has_perm("orders.view_order")
            or any(user.has_perm(p) for p in self.custom_permissions)
        )

    def has_add_permission(self, request):
        return request.user.is_superuser or request.user.has_perm(
            "orders.add_order"
        )

    def has_change_permission(self, request, obj=None):
        user = request.user

        return (
            user.is_superuser
            or any(user.has_perm(p) for p in self.custom_permissions)
            or user.has_perm("orders.change_order")
        )

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser or request.user.has_perm(
            "orders.delete_order"
        )

    def get_readonly_fields(self, request, obj=None):
        user = request.user

        readonly = list(self.base_readonly_fields)

        if not (
            user.is_superuser
            or user.has_perm("orders.manage_order_status")
        ):
            readonly.extend(self.status_fields)

        if not (
            user.is_superuser
            or user.has_perm("orders.manage_shipping")
        ):
            readonly.extend(self.shipping_fields)

        if not (
            user.is_superuser
            or user.has_perm("orders.manage_cancellation")
        ):
            readonly.extend(self.cancellation_fields)

        return tuple(readonly)

    def save_model(self, request, obj, form, change):
        user = request.user

        if not change:
            if not (user.is_superuser or user.has_perm("orders.add_order")):
                raise PermissionDenied

            return super().save_model(request, obj, form, change)

        old_obj = Order.objects.get(pk=obj.pk)

        if old_obj.status != obj.status and not (
            user.is_superuser
            or user.has_perm("orders.manage_order_status")
        ):
            raise PermissionDenied

        shipping_changed = any(
            getattr(old_obj, field) != getattr(obj, field)
            for field in self.shipping_fields
        )

        if shipping_changed and not (
            user.is_superuser
            or user.has_perm("orders.manage_shipping")
        ):
            raise PermissionDenied

        cancellation_changed = any(
            getattr(old_obj, field) != getattr(obj, field)
            for field in self.cancellation_fields
        )

        if cancellation_changed and not (
            user.is_superuser
            or user.has_perm("orders.manage_cancellation")
        ):
            raise PermissionDenied

        return super().save_model(request, obj, form, change)

    @admin.display(description="مبلغ کل سفارش")
    def total_price_display(self, obj):
        return sum(
            (item.total_price for item in obj.items.all()),
            start=0,
        )


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "order",
        "product",
        "product_price",
        "quantity",
        "total_price_display",
    )

    search_fields = (
        "product__name",
        "order__id",
        "order__user__username",
    )

    list_filter = ("order__status",)

    def has_module_permission(self, request):
        return request.user.is_superuser or request.user.has_perm(
            "orders.view_order"
        )

    def has_view_permission(self, request, obj=None):
        return self.has_module_permission(request)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    @admin.display(description="مبلغ کل")
    def total_price_display(self, obj):
        return obj.total_price


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "order",
        "amount",
        "status",
        "gateway",
        "gateway_transaction_id",
        "created_at",
    )

    list_filter = (
        "status",
        "gateway",
        "created_at",
    )

    search_fields = (
        "order__id",
        "gateway_transaction_id",
        "authority",
    )

    ordering = ("-created_at",)
