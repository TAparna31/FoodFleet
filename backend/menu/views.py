
from decimal import Decimal, InvalidOperation

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status

from .models import MenuItem
from .serializers import MenuItemSerializer


# Add Menu Item
@api_view(['POST'])
def add_menu_item(request):

    serializer = MenuItemSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()

        return Response(
            {
                "message": "Menu item added successfully!",
                "data": serializer.data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Get All Menu Items
@api_view(['GET'])
@permission_classes([AllowAny])
def menu_item_list(request):

    menu_items = MenuItem.objects.all()

    serializer = MenuItemSerializer(
        menu_items,
        many=True
    )

    return Response(serializer.data)


# Get Menu Items by Restaurant
@api_view(['GET'])
@permission_classes([AllowAny])
def restaurant_menu(request, restaurant_id):

    menu_items = MenuItem.objects.filter(
        restaurant_id=restaurant_id
    )

    serializer = MenuItemSerializer(
        menu_items,
        many=True
    )

    return Response(serializer.data)


# Update Menu Item
@api_view(['PUT'])
def update_menu_item(request, pk):

    try:
        menu_item = MenuItem.objects.get(pk=pk)

    except MenuItem.DoesNotExist:
        return Response(
            {"message": "Menu item not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = MenuItemSerializer(
        menu_item,
        data=request.data
    )

    if serializer.is_valid():
        serializer.save()

        return Response({
            "message": "Menu item updated successfully!",
            "data": serializer.data
        })

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Delete Menu Item
@api_view(['DELETE'])
def delete_menu_item(request, pk):

    try:
        menu_item = MenuItem.objects.get(pk=pk)

    except MenuItem.DoesNotExist:
        return Response(
            {"message": "Menu item not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    menu_item.delete()

    return Response(
        {"message": "Menu item deleted successfully!"},
        status=status.HTTP_200_OK
    )


# Search and Filter Menu Items
@api_view(['GET'])
@permission_classes([AllowAny])
def search_menu_items(request):

    queryset = MenuItem.objects.all()

    # Search by food name
    keyword = request.query_params.get('search')

    if keyword:
        queryset = queryset.filter(
            name__icontains=keyword
        )

    # Get minimum and maximum prices
    raw_min_price = request.query_params.get('min_price')
    raw_max_price = request.query_params.get('max_price')

    try:

        min_price = Decimal(raw_min_price) if raw_min_price else None
        max_price = Decimal(raw_max_price) if raw_max_price else None

        if min_price is not None:
            if not min_price.is_finite() or min_price < 0:
                raise InvalidOperation

            queryset = queryset.filter(
                price__gte=min_price
            )

        if max_price is not None:
            if not max_price.is_finite() or max_price < 0:
                raise InvalidOperation

            queryset = queryset.filter(
                price__lte=max_price
            )

        if min_price is not None and max_price is not None:
            if min_price > max_price:
                return Response(
                    {'error': 'Minimum price cannot be greater than maximum price'},
                    status=status.HTTP_400_BAD_REQUEST
                )

    except (InvalidOperation, ValueError):
        return Response(
            {'error': 'Please enter valid positive prices'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Show only available food items
    queryset = queryset.filter(
        is_available=True
    )

    serializer = MenuItemSerializer(
        queryset,
        many=True
    )

    return Response(serializer.data)
