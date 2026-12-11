
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from .models import Cart, CartItem
from .serializers import CartSerializer
from menu.models import MenuItem


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):

    menu_item_id = request.data.get('menu_item')
    quantity = request.data.get('quantity', 1)

    if not menu_item_id:
        return Response(
            {'error': 'Menu item ID is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        quantity = int(quantity)

        if quantity < 1:
            raise ValueError

    except (ValueError, TypeError):
        return Response(
            {'error': 'Quantity must be a positive number'},
            status=status.HTTP_400_BAD_REQUEST
        )

    menu_item = get_object_or_404(MenuItem, id=menu_item_id)

    cart, created = Cart.objects.get_or_create(
        user=request.user
    )

    cart_item, item_created = CartItem.objects.get_or_create(
        cart=cart,
        menu_item=menu_item,
        defaults={'quantity': quantity}
    )

    if not item_created:
        cart_item.quantity += quantity
        cart_item.save()

    return Response(
        {
            'message': 'Item added to cart successfully',
            'cart': CartSerializer(cart).data
        },
        status=status.HTTP_200_OK
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def view_cart(request):

    cart, created = Cart.objects.get_or_create(
        user=request.user
    )

    serializer = CartSerializer(cart)

    return Response(serializer.data, status=status.HTTP_200_OK)
