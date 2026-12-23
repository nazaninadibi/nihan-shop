from django.conf import settings
from django.db import transaction
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import Address
from cart.models import Cart, CartItem
from inventory.models import InventoryMovement
from products.models import Product, ProductVariant

from .models import Order, OrderItem, Payment
from .payment_service import PaymentGatewayError, get_payment_gateway
from .serializers import OrderSerializer, PaymentSerializer


class CreateOrderView(generics.CreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer

    def create(self, request, *args, **kwargs):
        with transaction.atomic():

            # قفل سبد خرید کاربر تا پایان ثبت سفارش
            cart = (
                Cart.objects
                .select_for_update()
                .filter(user=request.user)
                .first()
            )

            if not cart:
                raise ValidationError(
                    {'error': 'Cart not found.'}
                )

            # قفل اقلام سبد خرید و مرتب‌سازی برای دسترسی منظم
            cart_items = list(
                CartItem.objects
                .select_for_update()
                .filter(cart=cart)
                .select_related('product', 'variant')
                .order_by('pk')
            )

            if not cart_items:
                raise ValidationError(
                    {'error': 'Cart is empty.'}
                )

            products = {}
            variants = {}
            required_stock = {}

            # بررسی موجودی و قفل‌کردن رکوردهای محصول
            for item in cart_items:
                product = (
                    Product.objects
                    .select_for_update()
                    .get(pk=item.product_id)
                )

                products[item.product_id] = product

                if not product.is_active:
                    raise ValidationError({
                        'error': (
                            f'Product "{product.name}" is not available.'
                        )
                    })

                if item.variant_id:
                    variant = (
                        ProductVariant.objects
                        .select_for_update()
                        .get(pk=item.variant_id)
                    )

                    variants[item.variant_id] = variant

                    if variant.product_id != product.id:
                        raise ValidationError({
                            'error': 'Invalid product variant.'
                        })

                    stock_key = ('variant', variant.id)
                    stock_item = variant

                else:
                    # محصول دارای تنوع باید با تنوع مشخص سفارش داده شود
                    if product.variants.exists():
                        raise ValidationError({
                            'error': (
                                f'Please select a variant for '
                                f'"{product.name}".'
                            )
                        })

                    stock_key = ('product', product.id)
                    stock_item = product

                if stock_key not in required_stock:
                    required_stock[stock_key] = {
                        'stock_item': stock_item,
                        'quantity': 0,
                        'product_name': product.name,
                    }

                required_stock[stock_key]['quantity'] += item.quantity

            # بررسی مجموع تعداد موردنیاز
            for data in required_stock.values():
                if data['stock_item'].stock < data['quantity']:
                    raise ValidationError({
                        'error': (
                            f'Not enough stock for '
                            f'"{data["product_name"]}".'
                        )
                    })

            address_id = request.data.get('address')

            if not address_id:
                raise ValidationError({
                    'address': 'لطفاً آدرس سفارش را مشخص کنید.'
                })

            try:
                address = Address.objects.get(
                    pk=address_id,
                    user=request.user
                )
            except Address.DoesNotExist:
                raise ValidationError({
                    'address': 'آدرس انتخاب‌شده معتبر نیست.'
                })

            order = Order.objects.create(
                user=request.user,
                status='pending',
                address=address
            )

            for item in cart_items:
                product = products[item.product_id]

                variant = (
                    variants.get(item.variant_id)
                    if item.variant_id else None
                )

                if variant and variant.price is not None:
                    price = variant.price
                else:
                    price = product.price

                OrderItem.objects.create(
                    order=order,
                    product=product,
                    variant=variant,
                    product_price=price,
                    quantity=item.quantity
                )

            total_amount = sum(
                item.total_price
                for item in order.items.all()
            )

            Payment.objects.create(
                order=order,
                amount=total_amount,
                status='pending'
            )

            serializer = self.get_serializer(order)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )


class OrderListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = (
            Order.objects
            .filter(user=request.user)
            .prefetch_related('items__product')
            .order_by('-created_at')
        )

        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)


class OrderDatailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            order = (
                Order.objects
                .prefetch_related('items__product')
                .get(id=pk, user=request.user)
            )
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found'},
                status=404
            )

        serializer = OrderSerializer(order)
        return Response(serializer.data)


class PaymentDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        payments = Payment.objects.filter(
            order__id=pk,
            order__user=request.user
        ).order_by('-created_at')

        serializer = PaymentSerializer(
            payments,
            many=True
        )

        return Response(serializer.data)


class StartPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            with transaction.atomic():
                order = Order.objects.select_for_update().get(
                    pk=pk,
                    user=request.user
                )

                if order.status != 'pending':
                    return Response(
                        {'error': 'Order cannot be paid.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                payment = Payment.objects.select_for_update().filter(
                    order=order,
                    status='pending'
                ).first()

                if payment is None:
                    latest_payment = Payment.objects.filter(
                        order=order
                    ).order_by('-created_at').first()

                    if (
                        not latest_payment
                        or latest_payment.status != 'failed'
                    ):
                        return Response(
                            {'error': 'Pending payment not found.'},
                            status=status.HTTP_404_NOT_FOUND
                        )

                    payment = Payment.objects.create(
                        order=order,
                        amount=latest_payment.amount,
                        gateway=latest_payment.gateway,
                        status='pending'
                    )

        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            gateway = get_payment_gateway(payment.gateway)
            result = gateway.create_payment(payment)
        except PaymentGatewayError:
            return Response(
                {
                    'error': (
                        'No payment gateway has been configured yet.'
                    )
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        if not result.success:
            return Response(
                {
                    'error': (
                        result.message or 'Could not start payment.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        payment.authority = result.authority
        payment.save(update_fields=['authority', 'updated_at'])

        return Response({
            'payment_url': result.payment_url,
            'message': 'Redirect user to payment gateway.'
        })


class MockPaymentCompleteView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if not settings.DEBUG:
            return Response(
                {'error': 'Not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        success = request.data.get('success')

        if not isinstance(success, bool):
            return Response(
                {'error': 'success must be true or false.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            payment = (
                Payment.objects
                .select_for_update()
                .filter(
                    order_id=pk,
                    order__user=request.user
                )
                .order_by('-created_at')
                .first()
            )

            if not payment:
                return Response(
                    {'error': 'Payment not found.'},
                    status=status.HTTP_404_NOT_FOUND
                )

            order = (
                Order.objects
                .select_for_update()
                .get(pk=payment.order_id)
            )

            if payment.status == 'successful':
                return Response({
                    'message': 'Payment already processed.',
                    'payment_status': payment.status,
                    'order_status': order.status,
                })

            if payment.status != 'pending' or order.status != 'pending':
                return Response(
                    {'error': 'Payment or order cannot be processed.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            try:
                gateway = get_payment_gateway(payment.gateway)
                result = gateway.verify_payment(
                    payment,
                    {'success': success}
                )
            except PaymentGatewayError:
                return Response(
                    {'error': 'Payment gateway unavailable.'},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE
                )

            if not result.success:
                payment.status = 'failed'
                payment.save(
                    update_fields=['status', 'updated_at']
                )

                return Response({
                    'message': 'Simulated payment failed.',
                    'payment_status': 'failed',
                    'order_status': order.status,
                })

            order_items = list(
                OrderItem.objects
                .filter(order=order)
                .select_related('product', 'variant')
            )

            if not order_items:
                return Response(
                    {'error': 'Order has no items.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            grouped_items = {}

            for item in order_items:
                if item.variant_id:
                    key = ('variant', item.variant_id)
                    stock_model = ProductVariant
                    stock_id = item.variant_id
                else:
                    key = ('product', item.product_id)
                    stock_model = Product
                    stock_id = item.product_id

                if key not in grouped_items:
                    grouped_items[key] = {
                        'stock_model': stock_model,
                        'stock_id': stock_id,
                        'quantity': 0,
                        'product_name': item.product.name,
                        'variant_id': item.variant_id,
                    }

                grouped_items[key]['quantity'] += item.quantity

            locked_items = []

            for data in grouped_items.values():
                stock_item = (
                    data['stock_model']
                    .objects
                    .select_for_update()
                    .get(pk=data['stock_id'])
                )

                quantity = data['quantity']

                if stock_item.stock < quantity:
                    return Response(
                        {
                            'error': (
                                f'Not enough stock for '
                                f'"{data["product_name"]}".'
                            )
                        },
                        status=status.HTTP_409_CONFLICT
                    )

                locked_items.append({
                    'stock_item': stock_item,
                    'quantity': quantity,
                    'variant_id': data['variant_id'],
                })

            for data in locked_items:
                stock_item = data['stock_item']
                quantity = data['quantity']

                stock_before = stock_item.stock

                stock_item.stock -= quantity
                stock_item.save(update_fields=['stock'])

                movement_data = {
                    'movement_type': (
                        InventoryMovement.MovementType.SALE
                    ),
                    'quantity': quantity,
                    'stock_before': stock_before,
                    'stock_after': stock_item.stock,
                    'performed_by': request.user,
                    'order': order,
                    'reason': (
                        f'فروش از طریق سفارش شماره {order.id}'
                    ),
                }

                if data['variant_id']:
                    movement_data['variant'] = stock_item
                else:
                    movement_data['product'] = stock_item

                InventoryMovement.objects.create(
                    **movement_data
                )

            payment.status = 'successful'
            payment.gateway_transaction_id = result.transaction_id
            payment.save(update_fields=[
                'status',
                'gateway_transaction_id',
                'updated_at',
            ])

            order.status = 'paid'
            order.save(update_fields=['status', 'updated_at'])

            cart = (
                Cart.objects
                .select_for_update()
                .filter(user=request.user)
                .first()
            )

            if cart:
                for item in order_items:
                    cart_item = (
                        CartItem.objects
                        .select_for_update()
                        .filter(
                            cart=cart,
                            product_id=item.product_id,
                            variant_id=item.variant_id,
                        )
                        .first()
                    )

                    if cart_item:
                        if cart_item.quantity <= item.quantity:
                            cart_item.delete()
                        else:
                            cart_item.quantity -= item.quantity
                            cart_item.save(update_fields=[
                                'quantity',
                                'updated_at',
                            ])

            return Response({
                'message': 'Simulated payment successful.',
                'payment_status': payment.status,
                'order_status': order.status,
                'transaction_id': payment.gateway_transaction_id,
            })