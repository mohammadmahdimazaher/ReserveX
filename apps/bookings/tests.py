from datetime import timedelta
import pytest
from django.core.exceptions import ValidationError
from django.utils import timezone
from django.contrib.auth import get_user_model
from apps.businesses.models import Business, Membership
from apps.catalog.models import Service
from .services import create_booking

@pytest.mark.django_db
def test_booking_calculates_end_time_and_prevents_overlapping_slot():
    User = get_user_model()
    owner = User.objects.create_user(email="owner@example.com", username="owner", password="safe-password")
    customer = User.objects.create_user(email="customer@example.com", username="customer", password="safe-password")
    business = Business.objects.create(name="Studio", slug="studio", owner=owner)
    Membership.objects.create(business=business, user=owner, role=Membership.Role.OWNER)
    service = Service.objects.create(business=business, name="Consultation", duration_minutes=45)
    start = timezone.now() + timedelta(days=2)
    booking = create_booking(customer=customer, business=business, service=service, starts_at=start)
    assert booking.ends_at == start + timedelta(minutes=45)
    with pytest.raises(ValidationError):
        create_booking(customer=customer, business=business, service=service, starts_at=start + timedelta(minutes=10))
