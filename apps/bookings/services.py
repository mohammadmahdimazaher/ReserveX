from datetime import timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from .models import Booking
from apps.catalog.models import Service
from apps.scheduling.models import WorkingHours


@transaction.atomic
def create_booking(*, customer, business, service, starts_at, staff=None, note=""):
    service = Service.objects.select_for_update().get(
        pk=service.pk, business=business, active=True
    )
    if starts_at <= timezone.now():
        raise ValidationError("Bookings must start in the future.")
    if staff and (staff.business_id != business.id or not staff.active):
        raise ValidationError("The selected staff member is not available for this business.")

    try:
        business_tz = ZoneInfo(business.timezone)
    except ZoneInfoNotFoundError:
        raise ValidationError("The business timezone is not configured correctly.")

    local_start = timezone.localtime(starts_at, business_tz)
    local_end = local_start + timedelta(minutes=service.duration_minutes)
    weekday = local_start.weekday()

    hours = WorkingHours.objects.filter(business=business, weekday=weekday)
    if staff:
        staff_hours = hours.filter(staff=staff)
        if staff_hours.exists():
            hours = staff_hours
        else:
            hours = hours.filter(staff__isnull=True)
    else:
        hours = hours.filter(staff__isnull=True)

    valid_window = hours.filter(
        is_closed=False,
        opens_at__lte=local_start.time(),
        closes_at__gte=local_end.time(),
    ).exists()
    if not valid_window:
        raise ValidationError("The selected time is outside the business working hours.")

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
