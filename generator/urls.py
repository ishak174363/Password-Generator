from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('api/password/generate/', views.PasswordGenerateView.as_view(), name='password-generate'),
]

