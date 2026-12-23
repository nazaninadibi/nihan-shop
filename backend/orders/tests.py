
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from accounts.models import Address
from inventory.models import InventoryMovement
from orders.models import Order, OrderItem, Payment
from products.models import Category, Product, ProductVariant

User = get_user_model()


@override_settings(DEBUG=True)
class MockPaymentInventoryTests(TestCase):

    def setUp(self):
        self.client = APIClient()

        self.user = User.objects.create_user(
            username='inventory_test_user',
            password='TestPassword123!'
        )

        self.client.force_authenticate(user=self.user)

        self.category = Category.objects.create(
            name='دسته تست',
            slug='test-category'
        )

        self.product = Product.objects.create(
            category=self.category,
            name='محصول آزمایشی',
            slug='test-product',
            description='محصول برای تست پرداخت و انبار',
            price=Decimal(100000),
            stock=10,
            is_active=True
        )

        self.address = Address.objects.create(
            user=self.user,
            title='خانه',
            province='تهران',
            city='تهران',
            address='آدرس آزمایشی',
            postal_code='1234567890',
            phone='09123456789'
        )

    def create_order(self, items):
        order = Order.objects.create(
            user=self.user,
            address=self.address,
            status='pending'
        )

        for item in items:
            OrderItem.objects.create(
                order=order,
                product=item['product'],
                variant=item.get('variant'),
                product_price=Decimal(100000),
                quantity=item['quantity']
            )

        Payment.objects.create(
            order=order,
            amount=Decimal(100000),
            status='pending'
        )

        return order

    def complete_payment(self, order, success=True):
        return self.client.post(
            f'/api/orders/{order.id}/payments/mock-complete/',
            {'success': success},
            format='json'
        )

    def test_successful_payment_reduces_stock_and_records_movement(self):
        order = self.create_order([
            {
                'product': self.product,
                'quantity': 3
            }
        ])

        response = self.complete_payment(order)

        self.assertEqual(response.status_code, 200)

        self.product.refresh_from_db()
        order.refresh_from_db()

        payment = Payment.objects.get(order=order)
        movement = InventoryMovement.objects.get(order=order)

        self.assertEqual(self.product.stock, 7)
        self.assertEqual(order.status, 'paid')
        self.assertEqual(payment.status, 'successful')

        self.assertEqual(movement.movement_type, 'sale')
        self.assertEqual(movement.quantity, 3)
        self.assertEqual(movement.stock_before, 10)
        self.assertEqual(movement.stock_after, 7)
        self.assertEqual(movement.product, self.product)

    def test_duplicate_order_items_are_aggregated(self):
        order = self.create_order([
            {
                'product': self.product,
                'quantity': 2
            },
            {
                'product': self.product,
                'quantity': 3
            }
        ])

        response = self.complete_payment(order)

        self.assertEqual(response.status_code, 200)

        self.product.refresh_from_db()

        movements = InventoryMovement.objects.filter(
            order=order
        )

        self.assertEqual(self.product.stock, 5)
        self.assertEqual(movements.count(), 1)

        movement = movements.first()

        self.assertEqual(movement.quantity, 5)
        self.assertEqual(movement.stock_before, 10)
        self.assertEqual(movement.stock_after, 5)

    def test_repeated_successful_payment_does_not_reduce_stock_twice(self):
        order = self.create_order([
            {
                'product': self.product,
                'quantity': 2
            }
        ])

        first_response = self.complete_payment(order)
        second_response = self.complete_payment(order)

        self.assertEqual(first_response.status_code, 200)
        self.assertEqual(second_response.status_code, 200)

        self.product.refresh_from_db()

        self.assertEqual(self.product.stock, 8)
        self.assertEqual(
            InventoryMovement.objects.filter(order=order).count(),
            1
        )

    def test_failed_payment_does_not_change_stock(self):
        order = self.create_order([
            {
                'product': self.product,
                'quantity': 4
            }
        ])

        response = self.complete_payment(
            order,
            success=False
        )

        self.assertEqual(response.status_code, 200)

        self.product.refresh_from_db()
        order.refresh_from_db()

        payment = Payment.objects.get(order=order)

        self.assertEqual(self.product.stock, 10)
        self.assertEqual(order.status, 'pending')
        self.assertEqual(payment.status, 'failed')

        self.assertEqual(
            InventoryMovement.objects.filter(order=order).count(),
            0
        )

    def test_insufficient_stock_does_not_complete_payment(self):
        order = self.create_order([
            {
                'product': self.product,
                'quantity': 15
            }
        ])

        response = self.complete_payment(order)

        self.assertEqual(response.status_code, 409)

        self.product.refresh_from_db()
        order.refresh_from_db()

        payment = Payment.objects.get(order=order)

        self.assertEqual(self.product.stock, 10)
        self.assertEqual(order.status, 'pending')
        self.assertEqual(payment.status, 'pending')

        self.assertEqual(
            InventoryMovement.objects.filter(order=order).count(),
            0
        )

    def test_variant_stock_is_reduced_and_recorded(self):
        variant = ProductVariant.objects.create(
            product=self.product,
            size='L',
            color='مشکی',
            stock=8,
            price=Decimal(120000)
        )

        order = self.create_order([
            {
                'product': self.product,
                'variant': variant,
                'quantity': 3
            }
        ])

        response = self.complete_payment(order)

        self.assertEqual(response.status_code, 200)

        variant.refresh_from_db()

        movement = InventoryMovement.objects.get(order=order)

        self.assertEqual(variant.stock, 5)
        self.assertEqual(movement.variant, variant)
        self.assertIsNone(movement.product)
        self.assertEqual(movement.quantity, 3)
        self.assertEqual(movement.stock_before, 8)
        self.assertEqual(movement.stock_after, 5)
