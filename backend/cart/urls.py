from django.urls import path
from . import views

urlpatterns = [
    path('add/', views.add_to_cart),
    path('view/', views.view_cart),
]