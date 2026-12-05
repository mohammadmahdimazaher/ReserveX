import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

@pytest.mark.django_db
def test_registration_endpoint_creates_user():
    client = APIClient()
    response = client.post("/api/v1/auth/register/", {
        "email":"new@example.com", "username":"newuser", "password":"a-very-strong-password"
    }, format="json")
    assert response.status_code == 201
    assert get_user_model().objects.filter(email="new@example.com").exists()
