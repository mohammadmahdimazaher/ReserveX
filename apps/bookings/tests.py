from datetime import time, timedelta

import pytest
from django.core.exceptions import ValidationError
from django.utils import timezone
from django.contrib.auth import get_user_model

from apps.businesses.models import Business, Membership
from apps.catalog.models import Service
from apps.scheduling.models import WorkingHours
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
    local_start = timezone.localtime(start)
    WorkingHours.objects.create(
        business=business, weekday=local_start.weekday(),
        opens_at=time(0, 0), closes_at=time(23, 59),
    )

    booking = create_booking(customer=customer, business=business, service=service, starts_at=start)
    assert booking.ends_at == start + timedelta(minutes=45)
    with pytest.raises(ValidationError):
        create_booking(customer=customer, business=business, service=service, starts_at=start + timedelta(minutes=10))


@pytest.mark.django_db
def test_booking_rejects_time_outside_working_hours():
    User = get_user_model()
    owner = User.objects.create_user(email="hours-owner@example.com", username="hours-owner", password="safe-password")
    customer = User.objects.create_user(email="hours-customer@example.com", username="hours-customer", password="safe-password")
    business = Business.objects.create(name="Hours Studio", slug="hours-studio", owner=owner)
    service = Service.objects.create(business=business, name="Consultation", duration_minutes=45)
    start = timezone.now() + timedelta(days=2)
    local_start = timezone.localtime(start)
    WorkingHours.objects.create(
        business=business, weekday=local_start.weekday(),
        opens_at=time(9, 0), closes_at=time(10, 0),
    )
    with pytest.raises(ValidationError):
        create_booking(customer=customer, business=business, service=service, starts_at=start)
