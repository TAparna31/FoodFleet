from rest_framework.test import APITestCase


class PublicRestaurantListTests(APITestCase):
    def test_restaurant_list_is_available_without_authentication(self):
        response = self.client.get('/api/restaurants/')

        self.assertEqual(response.status_code, 200)
