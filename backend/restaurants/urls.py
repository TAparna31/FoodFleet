from django.urls import path
from . import views

urlpatterns = [
    path('add/', views.add_restaurant),
    path('', views.restaurant_list),
    path('<int:pk>/', views.restaurant_detail),
    path('<int:pk>/update/', views.update_restaurant),
    path('<int:pk>/delete/', views.delete_restaurant),
    path('search/', views.search_restaurants),
]
