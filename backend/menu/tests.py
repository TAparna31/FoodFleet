from rest_framework.test import APITestCase


class PublicMenuListTests(APITestCase):
    def test_menu_list_is_available_without_authentication(self):
        response = self.client.get('/api/menu/')

        self.assertEqual(response.status_code, 200)
