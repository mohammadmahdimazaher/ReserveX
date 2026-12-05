from django.conf import settings
from django.db import models
from django.utils.text import slugify
class Business(models.Model):
 owner=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name='owned_businesses'); name=models.CharField(max_length=160); slug=models.SlugField(unique=True,blank=True); description=models.TextField(blank=True); email=models.EmailField(blank=True); phone=models.CharField(max_length=30,blank=True); timezone=models.CharField(max_length=64,default='UTC'); address=models.CharField(max_length=255,blank=True); is_active=models.BooleanField(default=True); created_at=models.DateTimeField(auto_now_add=True)
 def save(self,*a,**kw):
  if not self.slug: self.slug=slugify(self.name) or 'business'
  super().save(*a,**kw)
class Membership(models.Model):
 business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name='memberships'); user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE); role=models.CharField(max_length=12,choices=[('admin','Admin'),('manager','Manager'),('staff','Staff')],default='staff')
 class Meta: constraints=[models.UniqueConstraint(fields=('business','user'),name='unique_business_member')]
class Service(models.Model):
 business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name='services'); name=models.CharField(max_length=120); description=models.TextField(blank=True); duration_minutes=models.PositiveSmallIntegerField(default=30); price=models.DecimalField(max_digits=10,decimal_places=2,default=0); is_active=models.BooleanField(default=True)
class StaffMember(models.Model):
 business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name='staff'); user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.SET_NULL,null=True,blank=True); display_name=models.CharField(max_length=120); email=models.EmailField(blank=True); is_active=models.BooleanField(default=True); services=models.ManyToManyField(Service,blank=True)
