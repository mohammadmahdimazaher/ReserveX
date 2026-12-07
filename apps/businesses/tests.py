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


@pytest.mark.django_db
def test_business_owner_management_endpoint_and_tenant_permissions():
    User = get_user_model()
    owner = User.objects.create_user(email="owner@example.com", username="owner", password="a-very-strong-password")
    outsider = User.objects.create_user(email="outsider@example.com", username="outsider", password="a-very-strong-password")
    client = APIClient()
    client.force_authenticate(user=owner)

    response = client.post("/api/v1/businesses/", {
        "name": "Owner Studio",
        "slug": "owner-studio",
        "description": "A test business",
        "timezone": "UTC",
    }, format="json")
    assert response.status_code == 201
    business_id = response.data["id"]

    mine = client.get("/api/v1/businesses/mine/")
    assert mine.status_code == 200
    assert any(item["id"] == business_id for item in mine.data)

    client.force_authenticate(user=outsider)
    update = client.patch("/api/v1/businesses/owner-studio/", {"name": "Hijacked"}, format="json")
    assert update.status_code == 404

    create_service = client.post("/api/v1/services/", {
        "business": business_id,
        "name": "Unauthorized service",
        "duration_minutes": 30,
        "price": "10.00",
        "currency": "EUR",
        "active": True,
    }, format="json")
    assert create_service.status_code == 403


@pytest.mark.django_db
def test_active_business_working_hours_are_publicly_readable():
    from datetime import time
    from apps.businesses.models import Business, Membership
    from apps.scheduling.models import WorkingHours

    User = get_user_model()
    owner = User.objects.create_user(email="schedule-owner@example.com", username="schedule-owner", password="a-very-strong-password")
    business = Business.objects.create(name="Public Studio", slug="public-studio", owner=owner)
    Membership.objects.create(business=business, user=owner, role=Membership.Role.OWNER)
    WorkingHours.objects.create(
        business=business,
        weekday=0,
        opens_at=time(9, 0),
        closes_at=time(17, 0),
    )

    response = APIClient().get(f"/api/v1/working-hours/?business={business.id}")
    assert response.status_code == 200
    results = response.data.get("results", response.data)
    assert len(results) == 1
    assert results[0]["business"] == business.id
