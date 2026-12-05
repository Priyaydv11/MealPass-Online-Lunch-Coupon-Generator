from datetime import timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from .models import Coupon

User = get_user_model()


class MealPassAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.student_data = {
            'name': 'Aanya Sharma',
            'email': 'aanya@college.edu',
            'password': 'StrongPassword123!',
            'roll_number': 'CS2024001',
            'department': 'Computer Science',
        }
        self.admin_user = User.objects.create_superuser(
            username='admin',
            email='admin@college.edu',
            password='AdminPassword123!',
            first_name='Dining',
            last_name='Admin',
        )

    def test_register_login_and_profile(self):
        res = self.client.post('/api/auth/register/', self.student_data, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['user']['role'], 'student')
        self.assertIn('access', res.data)

        login_res = self.client.post(
            '/api/auth/login/',
            {'email': 'AANYA@college.edu', 'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login_res.data['access']}")

        profile_res = self.client.get('/api/auth/profile/')
        self.assertEqual(profile_res.status_code, status.HTTP_200_OK)
        self.assertEqual(profile_res.data['email'], 'aanya@college.edu')

    def test_coupon_generation_reuse_and_expiry(self):
        reg = self.client.post('/api/auth/register/', self.student_data, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {reg.data['access']}")

        first = self.client.post('/api/coupons/generate/', {}, format='json')
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        code = first.data['code']

        # Second call while active returns the same coupon
        second = self.client.post('/api/coupons/generate/', {}, format='json')
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        self.assertEqual(second.data['code'], code)

        # Expire the coupon manually and verify a new one is generated
        Coupon.objects.filter(code=code).update(expires_at=timezone.now() - timedelta(minutes=1))
        third = self.client.post('/api/coupons/generate/', {}, format='json')
        self.assertEqual(third.status_code, status.HTTP_201_CREATED)
        self.assertNotEqual(third.data['code'], code)

        listed = self.client.get('/api/coupons/')
        self.assertEqual(listed.status_code, status.HTTP_200_OK)
        statuses = {item['code']: item['status'] for item in listed.data}
        self.assertEqual(statuses[code], 'expired')
        self.assertEqual(statuses[third.data['code']], 'active')

    def test_admin_verify_and_records(self):
        reg = self.client.post('/api/auth/register/', self.student_data, format='json')
        student_token = reg.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {student_token}')
        gen = self.client.post('/api/coupons/generate/', {}, format='json')
        qr_token = gen.data['qr_token']

        # Student cannot verify coupons
        forbidden = self.client.post('/api/admin/coupons/verify/', {'code': qr_token}, format='json')
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

        # Admin logs in and verifies by QR token
        admin_login = self.client.post(
            '/api/auth/login/',
            {'email': 'admin@college.edu', 'password': 'AdminPassword123!'},
            format='json',
        )
        self.assertEqual(admin_login.status_code, status.HTTP_200_OK)
        self.assertEqual(admin_login.data['user']['role'], 'admin')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_login.data['access']}")

        verify_res = self.client.post('/api/admin/coupons/verify/', {'code': qr_token}, format='json')
        self.assertEqual(verify_res.status_code, status.HTTP_200_OK)
        self.assertEqual(verify_res.data['status'], 'redeemed')

        # Redeeming again fails
        dup_res = self.client.post('/api/admin/coupons/verify/', {'code': verify_res.data['code']}, format='json')
        self.assertEqual(dup_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Dashboard and records reflect student and coupon
        dash_res = self.client.get('/api/admin/dashboard/')
        self.assertEqual(dash_res.status_code, status.HTTP_200_OK)
        self.assertEqual(dash_res.data['total_students'], 1)
        self.assertEqual(dash_res.data['redeemed_today'], 1)

        students_res = self.client.get('/api/admin/students/')
        self.assertEqual(students_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(students_res.data), 1)
        self.assertEqual(students_res.data[0]['email'], 'aanya@college.edu')

        records_res = self.client.get('/api/admin/records/')
        self.assertEqual(records_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(records_res.data), 1)
        self.assertEqual(records_res.data[0]['status'], 'redeemed')
