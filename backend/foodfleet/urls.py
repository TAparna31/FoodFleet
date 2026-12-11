from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/', include('users.urls')),

    path('api/restaurants/', include('restaurants.urls')),

    path('api/menu/', include('menu.urls')),

    path('api/orders/', include('orders.urls')),
    path('api/payments/', include('payments.urls')),
    path('api/cart/', include('cart.urls')),
]