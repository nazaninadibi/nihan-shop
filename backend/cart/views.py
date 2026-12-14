from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from products.models import Product
from .models import Cart,CartItem
from .serializers import CartSerializer,CartItemSerializer
from rest_framework.exceptions import ValidationError

class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self,request):
        cart,created = Cart.objects.get_or_create(user = request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)


class AddToCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        product_id = request.data.get('product')
        variant_id = request.data.get('variant')
        quantity = request.data.get('quantity', 1)

        if not product_id:
            return Response(
                {'error': 'product is required.'},
                status=400
            )

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response(
                {'error': 'quantity must be a number.'},
                status=400
            )

        if quantity < 1:
            return Response(
                {'error': 'quantity must be at least 1.'},
                status=400
            )

        try:
            product = Product.objects.get(
                id=product_id,
                is_active=True
            )
        except Product.DoesNotExist:
            return Response(
                {'error': 'Product not found.'},
                status=404
            )

        variant = None

        if variant_id:
            from products.models import ProductVariant

            try:
                variant = ProductVariant.objects.get(
                    id=variant_id,
                    product=product
                )
            except ProductVariant.DoesNotExist:
                return Response(
                    {'error': 'Variant not found for this product.'},
                    status=404
                )

            available_stock = variant.stock
        else:
            if product.variants.exists():
                return Response(
                    {
                        'error': (
                            'Please select a variant for this product.'
                        )
                    },
                    status=400
                )

            available_stock = product.stock

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            variant=variant,
            defaults={'quantity': quantity}
        )

        new_quantity = quantity if created else item.quantity + quantity

        if new_quantity > available_stock:
            return Response(
                {'error': 'Not enough stock.'},
                status=400
            )

        item.quantity = new_quantity
        item.save()

        return Response(
            CartItemSerializer(item).data,
            status=201 if created else 200
        )


class CartItemUpdateView(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = CartItemSerializer

    def get_queryset(self):
        return CartItem.objects.filter(
            cart__user=self.request.user
        )

    def perform_update(self, serializer):
        item = self.get_object()

        quantity = serializer.validated_data.get(
            'quantity',
            item.quantity
        )

        if quantity < 1:
            raise ValidationError(
                {'quantity': 'Quantity must be at least 1.'}
            )

        if item.variant:
            available_stock = item.variant.stock
        else:
            available_stock = item.product.stock

        if quantity > available_stock:
            raise ValidationError(
                {'quantity': 'Not enough stock.'}
            )

        serializer.save()


class CartItemDeleteView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated]
    def get_queryset(self):
        return CartItem.objects.filter(
            cart__user = self.request.user
        )