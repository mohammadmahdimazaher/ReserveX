from django.db import models
from apps.businesses.models import Business
from apps.catalog.models import StaffMember
class WorkingHours(models.Model):
 business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name="working_hours")
 staff=models.ForeignKey(StaffMember,null=True,blank=True,on_delete=models.CASCADE,related_name="working_hours")
 weekday=models.PositiveSmallIntegerField(help_text="Monday=0, Sunday=6")
 opens_at=models.TimeField(); closes_at=models.TimeField(); is_closed=models.BooleanField(default=False)
 class Meta:
  ordering=["weekday","opens_at"]
  constraints=[models.CheckConstraint(condition=models.Q(weekday__gte=0,weekday__lte=6),name="weekday_in_range"),models.CheckConstraint(condition=models.Q(closes_at__gt=models.F("opens_at"))|models.Q(is_closed=True),name="working_hours_order")]
