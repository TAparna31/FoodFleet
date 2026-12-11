from django.urls import path
from . import views

urlpatterns = [
    path('add/', views.add_menu_item),
    path('', views.menu_item_list),
    path('restaurant/<int:restaurant_id>/', views.restaurant_menu),
    path('<int:pk>/update/', views.update_menu_item),
    path('<int:pk>/delete/', views.delete_menu_item),
    path('search/', views.search_menu_items),
]