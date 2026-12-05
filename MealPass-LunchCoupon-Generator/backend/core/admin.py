from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Coupon, User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('MealPass details', {'fields': ('role', 'roll_number', 'department')}),)
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('MealPass details', {'fields': ('email', 'role', 'roll_number', 'department')}),)
    list_display = ('email', 'first_name', 'last_name', 'role', 'is_staff')
    search_fields = ('email', 'first_name', 'last_name', 'roll_number')
    ordering = ('email',)


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ('code', 'student', 'status', 'created_at', 'expires_at', 'redeemed_at')
    search_fields = ('code', 'student__email', 'student__roll_number')
    list_filter = ('status',)
