from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    business_name = serializers.CharField(source="business.name", read_only=True)
    service_name = serializers.CharField(source="service.name", read_only=True)
    staff_name = serializers.CharField(source="staff.name", read_only=True, allow_null=True)

    class Meta:
        model = Booking
        fields = (
            "id", "business", "business_name", "service", "service_name",
            "staff", "staff_name", "customer", "starts_at", "ends_at",
            "status", "customer_note", "created_at",
        )
        read_only_fields = (
            "id", "customer", "ends_at", "status", "created_at",
            "business_name", "service_name", "staff_name",
        )
