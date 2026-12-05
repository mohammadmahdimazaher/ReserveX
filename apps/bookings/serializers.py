from rest_framework import serializers
from .models import Booking
class BookingSerializer(serializers.ModelSerializer):
 class Meta:
  model=Booking
  fields=("id","business","service","staff","customer","starts_at","ends_at","status","customer_note","created_at")
  read_only_fields=("id","customer","ends_at","status","created_at")
