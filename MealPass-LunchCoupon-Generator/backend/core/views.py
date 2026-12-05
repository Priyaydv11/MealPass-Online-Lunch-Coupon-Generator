import uuid
from datetime import timedelta

from django.contrib.auth import authenticate
from django.db import transaction
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Coupon, User
from .permissions import IsAdminUserRole
from .serializers import CouponSerializer, RegisterSerializer, UserSerializer


def auth_payload(user):
    refresh = RefreshToken.for_user(user)
    return {'refresh': str(refresh), 'access': str(refresh.access_token),
            'user': UserSerializer(user).data}


def expire_old_coupons(**filters):
    Coupon.objects.filter(status='active', expires_at__lte=timezone.now(), **filters) \
        .update(status='expired')


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(auth_payload(user), status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = str(request.data.get('email', '')).strip().lower()
        password = str(request.data.get('password', ''))
        candidate = User.objects.filter(email__iexact=email).first()
        user = authenticate(request, username=candidate.email, password=password) if candidate else None
        if not user:
            return Response({'detail': 'Invalid email or password.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(auth_payload(user))


class ProfileView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)


class CouponListView(generics.ListAPIView):
    serializer_class = CouponSerializer

    def get_queryset(self):
        expire_old_coupons(student=self.request.user)
        return Coupon.objects.filter(student=self.request.user).select_related('student') \
            .order_by('-created_at')


class GenerateCouponView(APIView):
    def post(self, request):
        with transaction.atomic():
            expire_old_coupons(student=request.user)
            active = Coupon.objects.filter(
                student=request.user, status='active', expires_at__gt=timezone.now()).first()
            if active:
                return Response(CouponSerializer(active).data)
            coupon = Coupon.objects.create(student=request.user)
        return Response(CouponSerializer(coupon).data, status=status.HTTP_201_CREATED)


class AdminDashboardView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        expire_old_coupons()
        now = timezone.localtime()
        start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        today = Coupon.objects.filter(created_at__gte=start, created_at__lt=start + timedelta(days=1))
        total = today.count()
        redeemed = today.filter(status='redeemed').count()
        return Response({
            'total_students': User.objects.filter(role='student', is_staff=False, is_superuser=False).count(),
            'coupons_today': total,
            'redeemed_today': redeemed,
            'active_coupons': Coupon.objects.filter(status='active', expires_at__gt=timezone.now()).count(),
            'redemption_rate': round(redeemed * 100 / total, 1) if total else 0,
        })


class AdminStudentsView(generics.ListAPIView):
    permission_classes = [IsAdminUserRole]
    serializer_class = UserSerializer

    def get_queryset(self):
        return User.objects.filter(role='student', is_staff=False, is_superuser=False).order_by('first_name', 'email')


class AdminRecordsView(generics.ListAPIView):
    permission_classes = [IsAdminUserRole]
    serializer_class = CouponSerializer

    def get_queryset(self):
        expire_old_coupons()
        return Coupon.objects.select_related('student').order_by('-created_at')


def find_coupon(raw):
    """Look a coupon up by its printed code (MP-XXXXXXXX) or by the UUID encoded in the QR."""
    raw = (raw or '').strip()
    if not raw:
        return None
    coupon = Coupon.objects.filter(code__iexact=raw).first()
    if coupon:
        return coupon
    try:
        token = uuid.UUID(raw)
    except ValueError:
        return None
    return Coupon.objects.filter(qr_token=token).first()


class VerifyCouponView(APIView):
    permission_classes = [IsAdminUserRole]

    def post(self, request):
        raw_code = str(request.data.get('code') or '').strip()
        if not raw_code:
            return Response({'detail': 'Please enter a coupon code or QR value.'}, status=status.HTTP_400_BAD_REQUEST)
        found = find_coupon(raw_code)
        if not found:
            return Response({'detail': 'Coupon not found.'}, status=status.HTTP_404_NOT_FOUND)
        with transaction.atomic():
            coupon = Coupon.objects.select_for_update().select_related('student').get(pk=found.pk)
            coupon.refresh_status()
            if coupon.status != 'active':
                return Response({'detail': f'Coupon is {coupon.status}.'}, status=status.HTTP_400_BAD_REQUEST)
            coupon.status = 'redeemed'
            coupon.redeemed_at = timezone.now()
            coupon.save(update_fields=['status', 'redeemed_at'])
        student = coupon.student
        return Response({
            'detail': 'Coupon redeemed.',
            'code': coupon.code,
            'student_name': student.get_full_name().strip() or student.username,
            'status': coupon.status,
            'redeemed_at': coupon.redeemed_at,
        })
