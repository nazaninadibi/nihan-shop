
from django.contrib import admin

from .models import InventoryMovement


@admin.register(InventoryMovement)
class InventoryMovementAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'product',
        'variant',
        'movement_type',
        'quantity',
        'stock_before',
        'stock_after',
        'performed_by',
        'order',
        'created_at',
    )

    list_filter = (
        'movement_type',
        'created_at',
    )

    search_fields = (
        'product__name',
        'variant__product__name',
        'reason',
        'order__id',
        'performed_by__username',
    )

    readonly_fields = (
        'product',
        'variant',
        'movement_type',
        'quantity',
        'stock_before',
        'stock_after',
        'performed_by',
        'order',
        'reason',
        'created_at',
    )

    ordering = ('-created_at',)

    date_hierarchy = 'created_at'

    list_per_page = 30

    def get_queryset(self, request):
        queryset = super().get_queryset(request)

        return queryset.select_related(
            'product',
            'variant',
            'variant__product',
            'performed_by',
            'order',
        )

    def has_module_permission(self, request):
        return (
            request.user.is_superuser
            or request.user.has_perm('inventory.view_inventorymovement')
        )

    def has_view_permission(self, request, obj=None):
        return (
            request.user.is_superuser
            or request.user.has_perm('inventory.view_inventorymovement')
        )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
