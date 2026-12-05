from django.contrib import admin
from .models import Booking
@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
 list_display=("id","business","service","customer","starts_at","status")
 list_filter=("status","business")
 search_fields=("customer__email","business__name","service__name")
