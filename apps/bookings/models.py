from django.conf import settings
from django.db import models
from apps.businesses.models import Business
from apps.catalog.models import Service,StaffMember
class Booking(models.Model):
 class Status(models.TextChoices): PENDING="pending","Pending"; CONFIRMED="confirmed","Confirmed"; CANCELLED="cancelled","Cancelled"; COMPLETED="completed","Completed"; NO_SHOW="no_show","No show"
 business=models.ForeignKey(Business,on_delete=models.PROTECT,related_name="bookings")
 service=models.ForeignKey(Service,on_delete=models.PROTECT,related_name="bookings")
 staff=models.ForeignKey(StaffMember,null=True,blank=True,on_delete=models.PROTECT,related_name="bookings")
 customer=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="bookings")
 starts_at=models.DateTimeField(); ends_at=models.DateTimeField()
 status=models.CharField(max_length=12,choices=Status.choices,default=Status.PENDING)
 customer_note=models.TextField(blank=True)
 created_at=models.DateTimeField(auto_now_add=True); updated_at=models.DateTimeField(auto_now=True)
 class Meta:
  ordering=["-starts_at"]
  indexes=[models.Index(fields=["business","starts_at"]),models.Index(fields=["staff","starts_at"])]
  constraints=[models.CheckConstraint(condition=models.Q(ends_at__gt=models.F("starts_at")),name="booking_end_after_start")]
