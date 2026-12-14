
from django.db import models, IntegrityError

from rest_framework import generics, permissions
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated
from rest_framework.exceptions import ValidationError

from decimal import Decimal, InvalidOperation

from .models import (
    Product,
    Category,
    ProductReview,
    Favorite,
)

from .serializers import (
    ProductSerializer,
    CategorySerializer,
    ProductReviewSerializer,
    FavoriteSerializer,
)

from .pagination import ProductPagination
from .permissions import IsAdminOrSuperAdmin


class ProductListView(generics.ListCreateAPIView):
    serializer_class = ProductSerializer
    pagination_class = ProductPagination

    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True)

        category_slug = self.request.query_params.get('category')
        category_name = self.request.query_params.get('category_name')

        if category_name:
            matching_categories = Category.objects.filter(
                name__iexact=category_name
            )

            category_ids = list(
                matching_categories.values_list('id', flat=True)
            )

            checked_ids = category_ids.copy()

            while checked_ids:
                children_ids = list(
                    Category.objects.filter(
                        parent_id__in=checked_ids
                    ).values_list('id', flat=True)
                )

                category_ids.extend(children_ids)
                checked_ids = children_ids

            queryset = queryset.filter(category_id__in=category_ids)

        elif category_slug:
            category = Category.objects.filter(
                slug=category_slug
            ).first()

            if category:
                category_ids = [category.id]
                checked_ids = [category.id]

                while checked_ids:
                    children_ids = list(
                        Category.objects.filter(
                            parent_id__in=checked_ids
                        ).values_list('id', flat=True)
                    )

                    category_ids.extend(children_ids)
                    checked_ids = children_ids

                queryset = queryset.filter(
                    category_id__in=category_ids
                )

        # فیلتر محدوده قیمت
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')

        try:
            if min_price:
                queryset = queryset.filter(
                    price__gte=Decimal(min_price)
                )

            if max_price:
                queryset = queryset.filter(
                    price__lte=Decimal(max_price)
                )

        except InvalidOperation:
            pass

        # جست‌وجوی محصولات
        search = self.request.query_params.get('search')

        if search:
            queryset = queryset.filter(
                models.Q(name__icontains=search) |
                models.Q(description__icontains=search)
            )

        # مرتب‌سازی محصولات
        ordering = self.request.query_params.get('ordering')

        if ordering == '-sales_count':
            queryset = queryset.annotate(
                sales_count=models.Sum(
                    'order_items__quantity',
                    filter=models.Q(
                        order_items__order__status__in=[
                            'paid',
                            'shipped',
                            'completed'
                        ]
                    ),
                    default=0
                )
            ).order_by('-sales_count', '-created_at')

        elif ordering == '-average_rating':
            queryset = queryset.annotate(
                average_rating=models.Avg('reviews__rating'),
                reviews_count=models.Count('reviews')
            ).order_by(
                '-average_rating',
                '-reviews_count',
                '-created_at'
            )

        elif ordering in ['price', '-price', '-created_at']:
            queryset = queryset.order_by(ordering)

        return queryset

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminOrSuperAdmin()]

        return []


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.filter(is_active=True)
    serializer_class = ProductSerializer


class CategoryListView(generics.ListCreateAPIView):
    queryset = Category.objects.all().order_by('id')
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]

        return [IsAdminOrSuperAdmin()]


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]

        return [IsAdminOrSuperAdmin()]

    def perform_destroy(self, instance):
        if instance.children.exists() or instance.products.exists():
            raise ValidationError(
                'ابتدا محصولات و زیر‌دسته‌های این دسته را منتقل یا حذف کنید.'
            )

        instance.delete()


# نظرات کاربران

class ProductReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductReviewSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return ProductReview.objects.filter(
            product_id=self.kwargs['product_id']
        ).select_related('user', 'product')

    def perform_create(self, serializer):
        product_id = self.kwargs['product_id']

        if not Product.objects.filter(
            id=product_id,
            is_active=True
        ).exists():
            raise ValidationError(
                {'product': 'محصول پیدا نشد یا فعال نیست.'}
            )

        try:
            serializer.save(
                user=self.request.user,
                product_id=product_id
            )

        except IntegrityError:
            raise ValidationError(
                {'detail': 'شما قبلاً برای این محصول نظر ثبت کرده‌اید.'}
            )


# علاقه‌مندی‌های کاربران

class FavoriteListCreateView(generics.ListCreateAPIView):
    serializer_class = FavoriteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(
            user=self.request.user
        ).select_related(
            'product',
            'user'
        )

    def perform_create(self, serializer):
        product = serializer.validated_data['product']

        if not product.is_active:
            raise ValidationError(
                {'product': 'این محصول در حال حاضر فعال نیست.'}
            )

        if Favorite.objects.filter(
            user=self.request.user,
            product=product
        ).exists():
            raise ValidationError(
                {'detail': 'این محصول قبلاً به علاقه‌مندی‌ها اضافه شده است.'}
            )

        try:
            serializer.save(user=self.request.user)

        except IntegrityError:
            raise ValidationError(
                {'detail': 'این محصول قبلاً به علاقه‌مندی‌ها اضافه شده است.'}
            )


class FavoriteDeleteView(generics.DestroyAPIView):
    serializer_class = FavoriteSerializer
    permission_classes = [IsAuthenticated]

    lookup_field = 'product_id'
    lookup_url_kwarg = 'product_id'

    def get_queryset(self):
        return Favorite.objects.filter(
            user=self.request.user
        )
