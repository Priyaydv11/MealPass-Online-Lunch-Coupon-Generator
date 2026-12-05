from django.urls import path

from .views import (
    AdminDashboardView,
    AdminRecordsView,
    AdminStudentsView,
    CouponListView,
    GenerateCouponView,
    LoginView,
    ProfileView,
    RegisterView,
    VerifyCouponView,
)

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/profile/', ProfileView.as_view(), name='profile'),
    path('coupons/', CouponListView.as_view(), name='coupon-list'),
    path('coupons/generate/', GenerateCouponView.as_view(), name='coupon-generate'),
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('admin/students/', AdminStudentsView.as_view(), name='admin-students'),
    path('admin/records/', AdminRecordsView.as_view(), name='admin-records'),
    path('admin/coupons/verify/', VerifyCouponView.as_view(), name='admin-coupon-verify'),
]
