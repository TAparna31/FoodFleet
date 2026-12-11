from rest_framework import serializers
from .models import Restaurant


class RestaurantSerializer(serializers.ModelSerializer):

    class Meta:
        model = Restaurant

        fields = [
            'id',
            'name',
            'description',
            'address',
            'phone_number',
            'is_open',
            'created_at'
        ]