import json
from pathlib import Path

from django.contrib.auth.hashers import identify_hasher
from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient


class ApiRootTests(TestCase):
    def test_api_root_lists_available_endpoints(self):
        response = APIClient().get('/api/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['message'], 'Welcome to FoodFleet API!')
        self.assertEqual(
            response.data['endpoints']['restaurants'],
            '/api/restaurants/',
        )
        self.assertEqual(response.data['endpoints']['cart'], '/api/cart/')


class UserLoginTests(TestCase):
    def test_login_returns_token_for_valid_credentials(self):
        User.objects.create_user(
            username='login_test',
            password='test-only-password',
        )

        response = APIClient().post(
            '/api/login/',
            {'username': 'login_test', 'password': 'test-only-password'},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['username'], 'login_test')
        self.assertTrue(response.data['token'])

    def test_backup_user_password_is_django_encoded(self):
        backup_path = Path(__file__).resolve().parents[1] / 'foodfleet_backup.json'
        backup = json.loads(backup_path.read_text(encoding='utf-8'))
        user = next(
            item for item in backup
            if item.get('model') == 'auth.user'
            and item.get('fields', {}).get('username') == 'aparna_test'
        )

        self.assertEqual(
            identify_hasher(user['fields']['password']).algorithm,
            'pbkdf2_sha256',
        )
