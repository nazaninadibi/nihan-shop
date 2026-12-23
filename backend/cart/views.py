from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product, ProductVariant

from .models import Cart, CartItem
from .serializers import CartItemSerializer, CartSerializer


class CartView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(
            user=request.user
        )

        serializer = CartSerializer(cart)
        return Response(serializer.data)


class AddToCartView(APIView):
    permission_classes = (IsAuthenticated,)

    @transaction.atomic
    def post(self, request):
        product_id = request.data.get("product")
        variant_id = request.data.get("variant")
        quantity = request.data.get("quantity", 1)

        if product_id is None:
            return Response(
                {"error": "شناسه محصول الزامی است."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            product_id = int(product_id)
            quantity = int(quantity)

            if variant_id not in (None, ""):
                variant_id = int(variant_id)
            else:
                variant_id = None

        except (TypeError, ValueError):
            return Response(
                {"error": "شناسه محصول، تنوع یا تعداد معتبر نیست."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if product_id < 1 or quantity < 1:
            return Response(
                {"error": "شناسه و تعداد باید عدد مثبت باشند."},
                status=status.HTTP_400_BAD_REQUEST
            )

        product = get_object_or_404(
            Product.objects.select_for_update(),
            id=product_id,
            is_active=True
        )

        variant = None

        if variant_id is not None:
            variant = get_object_or_404(
                ProductVariant.objects.select_for_update(),
                id=variant_id,
                product=product
            )
            available_stock = variant.stock

        else:
            if product.variants.exists():
                return Response(
                    {"error": "لطفاً تنوع محصول را انتخاب کنید."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            available_stock = product.stock

        cart, _ = Cart.objects.get_or_create(
            user=request.user
        )

        item = (
            CartItem.objects
            .select_for_update()
            .filter(
                cart=cart,
                product=product,
                variant=variant
            )
            .first()
        )

        if item:
            new_quantity = item.quantity + quantity
        else:
            new_quantity = quantity

        if new_quantity > available_stock:
            return Response(
                {"error": "موجودی محصول برای این تعداد کافی نیست."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if item:
            item.quantity = new_quantity
            item.save(update_fields=["quantity", "updated_at"])
            created = False
        else:
            item = CartItem.objects.create(
                cart=cart,
                product=product,
                variant=variant,
                quantity=quantity
            )
            created = True

        serializer = CartItemSerializer(item)

        return Response(
            serializer.data,
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            )
        )


class CartItemUpdateView(generics.UpdateAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = CartItemSerializer
    http_method_names = ("put", "patch", "head", "options")

    def get_queryset(self):
        return CartItem.objects.filter(
            cart__user=self.request.user
        ).select_related(
            "product",
            "variant",
            "cart"
        )

    @transaction.atomic
    def perform_update(self, serializer):
        item = (
            CartItem.objects
            .select_for_update()
            .select_related("product", "variant")
            .get(
                pk=self.get_object().pk,
                cart__user=self.request.user
            )
        )

        quantity = serializer.validated_data.get(
            "quantity",
            item.quantity
        )

        if quantity < 1:
            raise ValidationError({
                "quantity": "تعداد باید حداقل یک باشد."
            })

        product = Product.objects.select_for_update().get(
            pk=item.product_id
        )

        if not product.is_active:
            raise ValidationError({
                "product": "این محصول دیگر فعال نیست."
            })

        if item.variant_id:
            variant = ProductVariant.objects.select_for_update().get(
                pk=item.variant_id,
                product=product
            )
            available_stock = variant.stock
        else:
            if product.variants.exists():
                raise ValidationError({
                    "variant": "برای این محصول باید تنوع انتخاب شود."
                })

            available_stock = product.stock

        if quantity > available_stock:
            raise ValidationError({
                "quantity": "موجودی محصول برای این تعداد کافی نیست."
            })

        serializer.instance = item
        serializer.save()


class CartItemDeleteView(generics.DestroyAPIView):
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return CartItem.objects.filter(
            cart__user=self.request.user
        )