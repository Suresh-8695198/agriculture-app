from django.urls import path
from .views import GoogleSignInView

urlpatterns = [
    path('google-signin', GoogleSignInView.as_view(), name='google-signin'),
]
