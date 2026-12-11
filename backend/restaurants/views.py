from django.db.models import Q
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status

from .models import Restaurant
from .serializers import RestaurantSerializer


# Add Restaurant
@api_view(['POST'])
def add_restaurant(request):

    serializer = RestaurantSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# List All Restaurants
@api_view(['GET'])
@permission_classes([AllowAny])
def restaurant_list(request):

    restaurants = Restaurant.objects.all()

    serializer = RestaurantSerializer(
        restaurants,
        many=True
    )

    return Response(serializer.data)


# Restaurant Details
@api_view(['GET'])
def restaurant_detail(request, pk):

    try:
        restaurant = Restaurant.objects.get(id=pk)

    except Restaurant.DoesNotExist:
        return Response(
            {'error': 'Restaurant not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = RestaurantSerializer(restaurant)

    return Response(serializer.data)


# Update Restaurant
@api_view(['PUT'])
def update_restaurant(request, pk):

    try:
        restaurant = Restaurant.objects.get(id=pk)

    except Restaurant.DoesNotExist:
        return Response(
            {'error': 'Restaurant not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = RestaurantSerializer(
        restaurant,
        data=request.data
    )

    if serializer.is_valid():
        serializer.save()

        return Response(serializer.data)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Delete Restaurant
@api_view(['DELETE'])
def delete_restaurant(request, pk):

    try:
        restaurant = Restaurant.objects.get(id=pk)

    except Restaurant.DoesNotExist:
        return Response(
            {'error': 'Restaurant not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    restaurant.delete()

    return Response(
        {'message': 'Restaurant deleted successfully'},
        status=status.HTTP_200_OK
    )
# Search Restaurants
@api_view(['GET'])
def search_restaurants(request):

    keyword = request.query_params.get('search', '')

    restaurants = Restaurant.objects.filter(
        Q(name__icontains=keyword) |
        Q(address__icontains=keyword)
    )

    serializer = RestaurantSerializer(
        restaurants,
        many=True
    )

    return Response(serializer.data)