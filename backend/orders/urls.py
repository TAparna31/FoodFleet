from django.urls import path
from . import views

urlpatterns = [
    path('place/', views.place_order),
    path('my-orders/', views.my_orders),
    path('<int:pk>/', views.order_detail),
    path('<int:pk>/cancel/', views.cancel_order),
    path('<int:pk>/status/', views.update_order_status),
]
