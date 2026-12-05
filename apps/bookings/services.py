from datetime import timedelta
from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from .models import Booking
from apps.catalog.models import Service

@transaction.atomic
def create_booking(*, customer, business, service, starts_at, staff=None, note=""):
    service = Service.objects.select_for_update().get(pk=service.pk, business=business, active=True)
    if starts_at <= timezone.now():
        raise ValidationError("Bookings must start in the future.")
    ends_at = starts_at + timedelta(minutes=service.duration_minutes)
    conflicts = Booking.objects.select_for_update().filter(
        business=business,
        status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
        starts_at__lt=ends_at,
        ends_at__gt=starts_at,
    )
    if staff:
        conflicts = conflicts.filter(Q(staff=staff) | Q(staff__isnull=True))
    if conflicts.exists():
        raise ValidationError("This time slot is no longer available.")
    return Booking.objects.create(
        customer=customer, business=business, service=service, staff=staff,
        starts_at=starts_at, ends_at=ends_at, customer_note=note,
    )
