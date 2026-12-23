
from rest_framework import serializers

from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    variant_size = serializers.CharField(
        source='variant.size',
        read_only=True,
        allow_null=True
    )

    variant_color = serializers.CharField(
        source='variant.color',
        read_only=True,
        allow_null=True
    )

    product_image = serializers.ImageField(
    source='product.image',
    read_only=True
    )
    product_price = serializers.SerializerMethodField()
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            'id',
            'product',
            'product_name',
            'product_image',
            'variant',
            'variant_size',
            'variant_color',
            'product_price',
            'quantity',
            'total_price',
        ]
        read_only_fields = [
            'id',
            'product',
            'product_name',
            'variant',
            'variant_size',
            'variant_color',
            'product_price',
            'total_price',
        ]

    def get_product_price(self, obj):
        if obj.variant and obj.variant.price is not None:
            return obj.variant.price
        return obj.product.price

    def get_total_price(self, obj):
        if obj.variant and obj.variant.price is not None:
            price = obj.variant.price
        else:
            price = obj.product.price

        return price * obj.quantity


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            'id',
            'items',
            'total_price',
            'created_at',
            'updated_at',
        ]

    def get_total_price(self, obj):
        total = 0

        for item in obj.items.select_related(
            'product',
            'variant'
        ).all():
            if item.variant and item.variant.price is not None:
                price = item.variant.price
            else:
                price = item.product.price

            total += price * item.quantity

        return total
