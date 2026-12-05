from django.conf import settings
from django.db import models
class Business(models.Model):
 class Status(models.TextChoices): ACTIVE="active","Active"; PAUSED="paused","Paused"
 name=models.CharField(max_length=180); slug=models.SlugField(max_length=200,unique=True)
 owner=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="owned_businesses")
 description=models.TextField(blank=True); timezone=models.CharField(max_length=64,default="UTC")
 email=models.EmailField(blank=True); phone=models.CharField(max_length=30,blank=True)
 status=models.CharField(max_length=12,choices=Status.choices,default=Status.ACTIVE)
 created_at=models.DateTimeField(auto_now_add=True)
 def __str__(self): return self.name
class Membership(models.Model):
 class Role(models.TextChoices): OWNER="owner","Owner"; MANAGER="manager","Manager"; STAFF="staff","Staff"
 business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name="memberships")
 user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name="business_memberships")
 role=models.CharField(max_length=10,choices=Role.choices,default=Role.STAFF)
 class Meta: constraints=[models.UniqueConstraint(fields=("business","user"),name="unique_business_member")]
