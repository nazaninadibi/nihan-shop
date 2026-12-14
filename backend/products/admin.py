from django.contrib import admin

from .models import Category , Product , ProductVariant , ProductImage


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'parent', 'created_at')
    search_fields = ('name', 'slug')
    list_filter = ('parent',)
    prepopulated_fields = {'slug': ('name',)}
    ordering = ('id',)

    def has_module_permission(self, request):
        return request.user.is_superuser

    def has_view_permission(self, request, obj=None):
        return request.user.is_superuser

    def has_add_permission(self, request):
        return request.user.is_superuser

    def has_change_permission(self, request, obj=None):
        return request.user.is_superuser

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 3



@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display =  ('name', 'category', 'price', 'original_price', 'stock', 'is_active', 'created_at')
    search_fields = ('name','slug')
    list_filter = ('category','is_active')
    inlines = [ProductVariantInline, ProductImageInline]
