
from django.contrib.auth import authenticate

from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes
)
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authtoken.models import Token

from .models import Profile
from .serializers import UserRegistrationSerializer, ProfileSerializer


# API ROOT
@api_view(['GET'])
@permission_classes([AllowAny])
def api_root(request):
    return Response({
        'message': 'Welcome to FoodFleet API!',
        'endpoints': {
            'profile': '/api/profile/',
            'hello': '/api/hello/',
            'register': '/api/register/',
            'login': '/api/login/',
            'restaurants': '/api/restaurants/',
            'menu': '/api/menu/',
            'orders': '/api/orders/',
            'payments': '/api/payments/',
            'cart': '/api/cart/',
        },
    })


# HOME / HELLO API
@api_view(['GET'])
@permission_classes([AllowAny])
def hello_api(request):
    return Response({
        'message': 'Welcome to FoodFleet Backend!'
    })


# USER REGISTRATION
@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def register_user(request):

    serializer = UserRegistrationSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()

        return Response(
            {"message": "User registered successfully!"},
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# USER LOGIN
@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def login_user(request):

    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(
        username=username,
        password=password
    )

    if user is not None:

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            "message": "Login successful!",
            "username": user.username,
            "token": token.key
        }, status=status.HTTP_200_OK)

    return Response({
        "message": "Invalid username or password"
    }, status=status.HTTP_401_UNAUTHORIZED)


# USER PROFILE
@api_view(['GET', 'PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def user_profile(request):

    profile, created = Profile.objects.get_or_create(
        user=request.user
    )

    if request.method == 'GET':

        serializer = ProfileSerializer(profile)
        return Response(serializer.data)

    elif request.method == 'PUT':

        serializer = ProfileSerializer(
            profile,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                "message": "Profile updated successfully!",
                "data": serializer.data
            })

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
