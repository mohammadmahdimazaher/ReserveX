import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_user_email_is_unique_and_password_is_hashed():
    user = get_user_model().objects.create_user(
        email="client@example.com",
        username="client",
        password="a-strong-password",
    )
    assert user.check_password("a-strong-password")
    assert user.email == "client@example.com"


@pytest.mark.django_db
def test_registration_endpoint_creates_account_and_hashes_password():
    response = APIClient().post(
        "/api/v1/auth/register/",
        {
            "first_name": "Test",
            "last_name": "Customer",
            "email": "new-customer@example.com",
            "username": "new-customer",
            "phone": "",
            "password": "a-strong-password-123",
        },
        format="json",
    )

    assert response.status_code == 201
    user = get_user_model().objects.get(email="new-customer@example.com")
    assert user.check_password("a-strong-password-123")
    assert "password" not in response.data


@pytest.mark.django_db
def test_registration_rejects_duplicate_email():
    User = get_user_model()
    User.objects.create_user(
        email="existing@example.com",
        username="existing",
        password="a-strong-password-123",
    )

    response = APIClient().post(
        "/api/v1/auth/register/",
        {
            "first_name": "Another",
            "last_name": "Customer",
            "email": "EXISTING@example.com",
            "username": "another",
            "phone": "",
            "password": "a-strong-password-123",
        },
        format="json",
    )

    assert response.status_code == 400
    assert "email" in response.data
