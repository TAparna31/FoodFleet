from django.db import models


class Restaurant(models.Model):

    name = models.CharField(max_length=150)

    description = models.TextField(blank=True)

    address = models.TextField()

    phone_number = models.CharField(max_length=15)

    is_open = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name