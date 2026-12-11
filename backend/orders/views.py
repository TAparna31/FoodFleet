from rest_framework.decorators import authentication_classes
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAdminUser
from decimal import Decimal, InvalidOperation

from django.db import transaction

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Order, OrderItem
from .serializers import OrderSerializer

from restaurants.models import Restaurant
from menu.models import MenuItem


# 1. Place Order
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def place_order(request):

    restaurant_id = request.data.get('restaurant')
    delivery_address = request.data.get('delivery_address')
    items_data = request.data.get('items')

    if not restaurant_id or not delivery_address or not items_data:
        return Response(
            {'error': 'Restaurant, delivery address and items are required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not isinstance(items_data, list):
        return Response(
            {'error': 'Items must be a list'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        restaurant = Restaurant.objects.get(id=restaurant_id)
    except Restaurant.DoesNotExist:
        return Response(
            {'error': 'Restaurant not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    validated_items = []
    total_amount = Decimal('0.00')

    for item in items_data:

        try:
            menu_item_id = item.get('menu_item')
            quantity = int(item.get('quantity', 0))

            if quantity <= 0:
                return Response(
                    {'error': 'Quantity must be greater than zero'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            menu_item = MenuItem.objects.get(
                id=menu_item_id,
                restaurant=restaurant,
                is_available=True
            )

        except (ValueError, TypeError, AttributeError):
            return Response(
                {'error': 'Invalid item or quantity'},
                status=status.HTTP_400_BAD_REQUEST
            )

        except MenuItem.DoesNotExist:
            return Response(
                {'error': 'Menu item not found or unavailable'},
                status=status.HTTP_404_NOT_FOUND
            )

        item_total = menu_item.price * quantity
        total_amount += item_total

        validated_items.append({
            'menu_item': menu_item,
            'quantity': quantity,
            'price': menu_item.price
        })

    with transaction.atomic():

        order = Order.objects.create(
            customer=request.user,
            restaurant=restaurant,
            delivery_address=delivery_address,
            total_amount=total_amount
        )

        for item in validated_items:

            OrderItem.objects.create(
                order=order,
                menu_item=item['menu_item'],
                quantity=item['quantity'],
                price=item['price']
            )

    serializer = OrderSerializer(order)

    return Response(
        serializer.data,
        status=status.HTTP_201_CREATED
    )


# 2. Get My Orders
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_orders(request):

    orders = Order.objects.filter(
        customer=request.user
    ).order_by('-created_at')

    serializer = OrderSerializer(
        orders,
        many=True
    )

    return Response(serializer.data)


# 3. Get Order Details
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_detail(request, pk):

    try:
        order = Order.objects.get(
            id=pk,
            customer=request.user
        )

    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = OrderSerializer(order)

    return Response(serializer.data)

# 4. Cancel Order
@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def cancel_order(request, pk):

    try:
        order = Order.objects.get(
            id=pk,
            customer=request.user
        )

    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    if order.status not in ['Pending', 'Confirmed']:
        return Response(
            {'error': 'This order cannot be cancelled'},
            status=status.HTTP_400_BAD_REQUEST
        )

    order.status = 'Cancelled'
    order.save()

    return Response({
        'message': 'Order cancelled successfully',
        'order_id': order.id,
        'status': 'Cancelled'
    })


# 5. Update Order Status (Admin Only)
@api_view(['PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAdminUser])
def update_order_status(request, pk):

    try:
        order = Order.objects.get(id=pk)

    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    new_status = request.data.get('status')

    allowed_statuses = [
        'Pending',
        'Confirmed',
        'Preparing',
        'Delivered',
        'Cancelled'
    ]

    if new_status not in allowed_statuses:
        return Response(
            {'error': 'Invalid order status'},
            status=status.HTTP_400_BAD_REQUEST
        )

    order.status = new_status
    order.save()

    return Response({
        'message': 'Order status updated successfully',
        'order_id': order.id,
        'status': order.status
    })
