from django.conf import settings
from django.db import models
from django.db.models import Q
from businesses.models import Business,Service,StaffMember
class Availability(models.Model):
 business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name='availabilities'); staff=models.ForeignKey(StaffMember,on_delete=models.CASCADE,null=True,blank=True); weekday=models.PositiveSmallIntegerField(choices=[(i,n) for i,n in enumerate(('Mon','Tue','Wed','Thu','Fri','Sat','Sun'))]); start_time=models.TimeField(); end_time=models.TimeField(); is_active=models.BooleanField(default=True)
 class Meta: constraints=[models.CheckConstraint(condition=Q(end_time__gt=models.F('start_time')),name='availability_end_after_start')]
class Appointment(models.Model):
 business=models.ForeignKey(Business,on_delete=models.PROTECT,related_name='appointments'); service=models.ForeignKey(Service,on_delete=models.PROTECT); staff=models.ForeignKey(StaffMember,on_delete=models.PROTECT,null=True,blank=True); customer=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name='appointments'); starts_at=models.DateTimeField(); ends_at=models.DateTimeField(); status=models.CharField(max_length=12,choices=[('pending','Pending'),('confirmed','Confirmed'),('cancelled','Cancelled'),('completed','Completed')],default='pending'); customer_note=models.TextField(blank=True); created_at=models.DateTimeField(auto_now_add=True)
 class Meta: indexes=[models.Index(fields=('business','starts_at')),models.Index(fields=('staff','starts_at'))]; constraints=[models.CheckConstraint(condition=Q(ends_at__gt=models.F('starts_at')),name='appointment_end_after_start')]
