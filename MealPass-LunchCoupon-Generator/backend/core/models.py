import uuid
from datetime import timedelta

from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    ROLE_CHOICES = (('student', 'Student'), ('admin', 'Admin'))
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='student')
    roll_number = models.CharField(max_length=40, blank=True)
    department = models.CharField(max_length=100, blank=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def save(self, *args, **kwargs):
        # Superusers (createsuperuser) are always admins in the MealPass UI.
        if self.is_superuser and self.role != 'admin':
            self.role = 'admin'
            update_fields = kwargs.get('update_fields')
            if update_fields is not None:
                kwargs['update_fields'] = set(update_fields) | {'role'}
        super().save(*args, **kwargs)

    def __str__(self):
        return self.email


class Coupon(models.Model):
    STATUS = (('active', 'Active'), ('redeemed', 'Redeemed'), ('expired', 'Expired'))
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='coupons')
    code = models.CharField(max_length=20, unique=True, editable=False)
    qr_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    status = models.CharField(max_length=10, choices=STATUS, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    redeemed_at = models.DateTimeField(null=True, blank=True)

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = 'MP-' + uuid.uuid4().hex[:8].upper()
        if not self.expires_at:
            self.expires_at = timezone.now() + timedelta(hours=4)
        super().save(*args, **kwargs)

    def refresh_status(self):
        if self.status == 'active' and self.expires_at <= timezone.now():
            self.status = 'expired'
            self.save(update_fields=['status'])

    def __str__(self):
        return self.code
