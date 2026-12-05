from django.db import models
from apps.businesses.models import Business
class StaffMember(models.Model):
 business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name="staff")
 name=models.CharField(max_length=120); email=models.EmailField(blank=True); active=models.BooleanField(default=True)
 def __str__(self): return self.name
class Service(models.Model):
 business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name="services")
 name=models.CharField(max_length=160); description=models.TextField(blank=True)
 duration_minutes=models.PositiveSmallIntegerField(); price=models.DecimalField(max_digits=10,decimal_places=2,default=0)
 currency=models.CharField(max_length=3,default="EUR"); active=models.BooleanField(default=True)
 class Meta: constraints=[models.CheckConstraint(condition=models.Q(duration_minutes__gt=0),name="service_duration_positive")]
 def __str__(self): return self.name
