
from django.urls import path

from .views import (
    CategoryDetailView,
    CategoryListView,
    FavoriteDeleteView,
    FavoriteListCreateView,
    ProductDetailView,
    ProductListView,
    ProductReviewListCreateView,
)

urlpatterns = [
    # دسته‌بندی‌ها
    path(
        'categories/',
        CategoryListView.as_view(),
        name='category-list'
    ),
    path(
        'categories/<int:pk>/',
        CategoryDetailView.as_view(),
        name='category-detail'
    ),

    # محصولات
    path(
        '',
        ProductListView.as_view(),
        name='product-list'
    ),
    path(
        '<int:pk>/',
        ProductDetailView.as_view(),
        name='product-detail'
    ),

    # نظرات محصولات
    path(
        '<int:product_id>/reviews/',
        ProductReviewListCreateView.as_view(),
        name='product-reviews'
    ),

    # علاقه‌مندی‌های کاربران
    path(
        'favorites/',
        FavoriteListCreateView.as_view(),
        name='favorite-list-create'
    ),
    path(
        'favorites/<int:product_id>/',
        FavoriteDeleteView.as_view(),
        name='favorite-delete'
    ),
]
