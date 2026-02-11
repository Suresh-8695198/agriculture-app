from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _
from .managers import CustomUserManager

class CustomUser(AbstractUser):
    ROLE_CHOICES = (
        ('farmer', 'Farmer'),
        ('supplier', 'Supplier'),
        ('consumer', 'Consumer'),
        ('pending', 'Pending Selection'),
    )

    username = None
    email = models.EmailField(_('email address'), blank=True, null=True)
    
    # Primary Identifier
    phone_number = models.CharField(_('phone number'), max_length=15, unique=True)
    
    # Additional fields
    is_verified = models.BooleanField(default=False)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='pending')
    
    USERNAME_FIELD = 'phone_number'
    REQUIRED_FIELDS = []

    objects = CustomUserManager()

    def __str__(self):
        return f"{self.phone_number} ({self.role})"
