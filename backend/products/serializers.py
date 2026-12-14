
from rest_framework import serializers
from django.db.models import Avg, Sum

from .models import (
    Category,
    Product,
    ProductVariant,
    ProductReview,
    ProductImage,
    Favorite,
)


class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'id',
            'name',
            'slug',
            'parent',
            'children',
            'description',
            'image',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'children',
            'created_at',
            'updated_at',
        ]

    def get_children(self, obj):
        return CategorySerializer(
            obj.children.all(),
            many=True,
            context=self.context
        ).data

    def validate(self, attrs):
        parent = attrs.get(
            'parent',
            self.instance.parent if self.instance else None
        )

        if self.instance and parent:
            ancestor = parent

            while ancestor:
                if ancestor.pk == self.instance.pk:
                    raise serializers.ValidationError({
                        'parent': 'این دسته نمی‌تواند والد خودش یا یکی از زیر‌دسته‌های خودش باشد.'
                    })

                ancestor = ancestor.parent

        return attrs


class ProductVariantSerializer(serializers.ModelSerializer):
    final_price = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = [
            'id',
            'product',
            'size',
            'color',
            'stock',
            'price',
            'created_at',
            'updated_at',
            'final_price',
        ]
        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]

    def get_final_price(self, obj):
        if obj.price is not None:
            return obj.price
        return obj.product.price


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image']


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    variants = ProductVariantSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)

    average_rating = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()
    sales_count = serializers.SerializerMethodField()

    def get_average_rating(self, obj):
        average = obj.reviews.aggregate(
            average=Avg('rating')
        )['average']

        return round(average, 2) if average is not None else 0

    def get_reviews_count(self, obj):
        return obj.reviews.count()

    def get_sales_count(self, obj):
        result = obj.order_items.filter(
            order__status__in=['paid', 'shipped', 'completed']
        ).aggregate(total=Sum('quantity'))

        return result['total'] or 0

    class Meta:
        model = Product
        fields = [
            'id',
            'category',
            'category_name',
            'name',
            'slug',
            'description',
            'price',
            'original_price',
            'stock',
            'image',
            'is_active',
            'created_at',
            'updated_at',
            'variants',
            'images',
            'average_rating',
            'reviews_count',
            'sales_count',
        ]
        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]


# نظرات کاربران

class ProductReviewSerializer(serializers.ModelSerializer):
    user = serializers.ReadOnlyField(source='user.username')
    product = serializers.PrimaryKeyRelatedField(read_only=True)

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                'امتیاز باید بین ۱ تا ۵ باشد.'
            )
        return value

    class Meta:
        model = ProductReview
        fields = [
            'id',
            'product',
            'user',
            'rating',
            'comment',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'product',
            'user',
            'created_at',
            'updated_at',
        ]


# علاقه‌مندی‌های کاربران

class FavoriteSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    product_details = ProductSerializer(
        source='product',
        read_only=True
    )

    product = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.filter(is_active=True)
    )

    class Meta:
        model = Favorite
        fields = [
            'id',
            'user',
            'product',
            'product_details',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'user',
            'created_at',
        ]
