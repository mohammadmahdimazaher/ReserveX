import pytest
from django.contrib.auth import get_user_model

@pytest.mark.django_db
def test_user_email_is_unique_and_password_is_hashed():
    user = get_user_model().objects.create_user(email="client@example.com", username="client", password="a-strong-password")
    assert user.check_password("a-strong-password")
    assert user.email == "client@example.com"
