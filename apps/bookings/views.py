from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.dateparse import parse_datetime
from rest_framework import status, viewsets, permissions
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from .models import Booking
from .serializers import BookingSerializer
from .services import create_booking

class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        return (Booking.objects.filter(customer=self.request.user) |
                Booking.objects.filter(business__memberships__user=self.request.user)).distinct()

    def create(self, request, *args, **kwargs):
        from apps.businesses.models import Business
        from apps.catalog.models import Service, StaffMember
        data = request.data
        starts_at = parse_datetime(str(data.get("starts_at", "")))
        if starts_at is None:
            raise ValidationError({"starts_at": "Provide a valid ISO-8601 datetime including timezone."})
        try:
            business = Business.objects.get(pk=data.get("business"), status=Business.Status.ACTIVE)
            service = Service.objects.get(pk=data.get("service"), business=business, active=True)
            staff = StaffMember.objects.filter(pk=data.get("staff"), business=business, active=True).first() if data.get("staff") else None
            if data.get("staff") and staff is None:
                raise ValidationError({"staff": "Invalid staff member for this business."})
            booking = create_booking(
                customer=request.user, business=business, service=service,
                starts_at=starts_at, staff=staff, note=data.get("customer_note", ""),
            )
        except (DjangoValidationError, ValueError, TypeError) as exc:
            raise ValidationError(getattr(exc, "messages", str(exc)))
        except (Business.DoesNotExist, Service.DoesNotExist):
            raise ValidationError({"detail": "The selected business or service is unavailable."})
        return Response(self.get_serializer(booking).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        if booking.customer_id != request.user.id and not booking.business.memberships.filter(user=request.user).exists():
            return Response(status=403)
        if booking.status not in [Booking.Status.PENDING, Booking.Status.CONFIRMED]:
            return Response({"detail": "This booking cannot be cancelled."}, status=400)
        booking.status = Booking.Status.CANCELLED
        booking.save(update_fields=["status", "updated_at"])
        return Response(self.get_serializer(booking).data)
