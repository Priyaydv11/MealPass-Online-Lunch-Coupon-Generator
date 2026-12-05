import re

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import Coupon

User = get_user_model()


def display_name(user):
    return user.get_full_name().strip() or user.username


def unique_username(email):
    local = email.split('@')[0] or 'user'
    base = re.sub(r'[^\w.@+-]', '_', local)[:140] or 'user'
    username, n = base, 1
    while User.objects.filter(username__iexact=username).exists():
        n += 1
        username = f'{base}{n}'
    return username


class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role', 'roll_number', 'department']

    def get_name(self, obj):
        return display_name(obj)

    def get_role(self, obj):
        return 'admin' if (obj.role == 'admin' or obj.is_staff or obj.is_superuser) else obj.role


class RegisterSerializer(serializers.ModelSerializer):
    name = serializers.CharField(write_only=True, max_length=150)
    email = serializers.EmailField(validators=[UniqueValidator(
        queryset=User.objects.all(), lookup='iexact',
        message='An account with this email already exists.')])
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['name', 'email', 'password', 'roll_number', 'department']

    def validate_email(self, value):
        return value.strip().lower()

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value

    def create(self, validated):
        name = validated.pop('name').strip()
        email = validated.pop('email')
        password = validated.pop('password')
        first, _, last = name.partition(' ')
        return User.objects.create_user(
            username=unique_username(email), email=email, password=password,
            first_name=first, last_name=last.strip(), **validated)  # roll_number, department


class CouponSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Coupon
        fields = ['id', 'code', 'qr_token', 'status', 'created_at', 'expires_at',
                  'redeemed_at', 'student_name']

    def get_student_name(self, obj):
        return display_name(obj.student)
