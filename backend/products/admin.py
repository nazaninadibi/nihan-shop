
from django.contrib import admin

from .models import (
    Category,
    Product,
    ProductImage,
    ProductVariant,
)


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 3


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "parent",
        "created_at",
    )

    search_fields = (
        "name",
        "slug",
    )

    list_filter = (
        "parent",
    )

    prepopulated_fields = {
        "slug": ("name",),
    }

    ordering = (
        "id",
    )


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "price",
        "original_price",
        "stock",
        "is_active",
        "created_at",
    )

    search_fields = (
        "name",
        "slug",
    )

    list_filter = (
        "category",
        "is_active",
    )

    prepopulated_fields = {
        "slug": ("name",),
    }

    inlines = [
        ProductVariantInline,
        ProductImageInline,
    ]

    ordering = (
        "-created_at",
    )


@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = (
        "product",
        "size",
        "color",
        "stock",
        "price",
    )

    list_filter = (
        "size",
        "color",
    )

    search_fields = (
        "product__name",
        "size",
        "color",
    )


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = (
        "product",
        "image",
        "created_at",
    )

    search_fields = (
        "product__name",
    )

    list_filter = (
        "created_at",
    )
