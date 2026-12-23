from rest_framework import serializers

from .models import Order, OrderItem, Payment


class OrderItemSerializer(serializers.ModelSerializer):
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

    total_price = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product',
            'product_name',
            'variant',
            'variant_size',
            'variant_color',
            'product_price',
            'quantity',
            'total_price',
        ]

        read_only_fields = [
            'product_name',
            'variant',
            'variant_size',
            'variant_color',
            'product_price',
            'total_price',
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(
        many=True,
        read_only=True
    )

    address = serializers.PrimaryKeyRelatedField(
    read_only=True
    )

    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'user',
            'total_price',
            'status',
            'address',
            'items',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'user',
            'total_price',
            'status',
            'items',
            'created_at',
            'updated_at',
        ]

    def get_total_price(self, obj):
        return sum(
            item.total_price
            for item in obj.items.all()
        )

#درگاه پرداخت

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            'id',
            'order',
            'amount',
            'status',
            'created_at',
        ]
        read_only_fields = fields
