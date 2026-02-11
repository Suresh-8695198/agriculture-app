from django.urls import path
from .views import RegisterView, LoginView, UpdateRoleView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('update-role/', UpdateRoleView.as_view(), name='update-role'),
]
