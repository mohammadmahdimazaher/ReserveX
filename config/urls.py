from django.contrib import admin
from django.urls import path,include
from rest_framework.routers import DefaultRouter
from rest_framework import serializers,viewsets,generics,permissions
from rest_framework.exceptions import ValidationError,PermissionDenied
from rest_framework_simplejwt.views import TokenObtainPairView,TokenRefreshView
from drf_spectacular.views import SpectacularAPIView,SpectacularSwaggerView
from django.db.models import Q
from django.db import transaction
from django.utils import timezone
from datetime import timedelta
from zoneinfo import ZoneInfo
from accounts.models import User
from businesses.models import Business,Membership,Service,StaffMember
from scheduling.models import Availability,Appointment
class RegisterSerializer(serializers.ModelSerializer):
 password=serializers.CharField(write_only=True,min_length=10)
 class Meta: model=User; fields=('id','username','email','password','first_name','last_name','phone')
 def create(self,d): return User.objects.create_user(**d)
class Register(generics.CreateAPIView):
 serializer_class=RegisterSerializer; permission_classes=[permissions.AllowAny]
def manage(b,u): return b.owner_id==u.id or b.memberships.filter(user=u,role__in=('admin','manager')).exists()
class BusinessSerializer(serializers.ModelSerializer):
 class Meta: model=Business; fields=('id','name','slug','description','email','phone','timezone','address','is_active','created_at'); read_only_fields=('id','slug','created_at')
class ServiceSerializer(serializers.ModelSerializer):
 class Meta: model=Service; fields='__all__'; read_only_fields=('id',)
class StaffSerializer(serializers.ModelSerializer):
 class Meta: model=StaffMember; fields='__all__'; read_only_fields=('id',)
class AvailabilitySerializer(serializers.ModelSerializer):
 class Meta: model=Availability; fields='__all__'; read_only_fields=('id',)
class AppointmentSerializer(serializers.ModelSerializer):
 class Meta: model=Appointment; fields=('id','business','service','staff','customer','starts_at','ends_at','status','customer_note','created_at'); read_only_fields=('id','customer','ends_at','status','created_at')
 def validate(self,a):
  s,b,staff,start=a['service'],a['business'],a.get('staff'),a['starts_at']
  if s.business_id!=b.id or not s.is_active: raise ValidationError('Invalid service for this business.')
  if staff and (staff.business_id!=b.id or not staff.is_active): raise ValidationError('Invalid staff member.')
  if start<=timezone.now(): raise ValidationError({'starts_at':'Must be in the future.'})
  end=start+timedelta(minutes=s.duration_minutes); z=ZoneInfo(b.timezone); local=start.astimezone(z); localend=end.astimezone(z)
  q=Availability.objects.filter(business=b,weekday=local.weekday(),is_active=True,start_time__lte=local.time().replace(tzinfo=None),end_time__gte=localend.time().replace(tzinfo=None))
  q=q.filter(Q(staff=staff)|Q(staff__isnull=True)) if staff else q.filter(staff__isnull=True)
  if not q.exists(): raise ValidationError({'starts_at':'Outside configured availability.'})
  a['ends_at']=end; return a
 def create(self,a):
  a['customer']=self.context['request'].user
  with transaction.atomic():
   q=Appointment.objects.select_for_update().filter(business=a['business'],status__in=('pending','confirmed'),starts_at__lt=a['ends_at'],ends_at__gt=a['starts_at'])
   q=q.filter(staff=a.get('staff')) if a.get('staff') else q.filter(staff__isnull=True)
   if q.exists(): raise ValidationError({'starts_at':'Slot already booked.'})
   return super().create(a)
class TenantViewSet(viewsets.ModelViewSet):
 permission_classes=[permissions.IsAuthenticated]
 def check_business(self,b):
  if not manage(b,self.request.user): raise PermissionDenied('Not allowed for this business.')
class Businesses(TenantViewSet):
 serializer_class=BusinessSerializer
 def get_queryset(self): return Business.objects.filter(Q(owner=self.request.user)|Q(memberships__user=self.request.user)).distinct()
 def perform_create(self,s): s.save(owner=self.request.user)
class Services(TenantViewSet):
 serializer_class=ServiceSerializer
 def get_queryset(self): return Service.objects.filter(Q(business__owner=self.request.user)|Q(business__memberships__user=self.request.user)).distinct()
 def perform_create(self,s): self.check_business(s.validated_data['business']); s.save()
class Staff(TenantViewSet):
 serializer_class=StaffSerializer
 def get_queryset(self): return StaffMember.objects.filter(Q(business__owner=self.request.user)|Q(business__memberships__user=self.request.user)).distinct()
 def perform_create(self,s): self.check_business(s.validated_data['business']); s.save()
class AvailabilityView(TenantViewSet):
 serializer_class=AvailabilitySerializer
 def get_queryset(self): return Availability.objects.filter(Q(business__owner=self.request.user)|Q(business__memberships__user=self.request.user)).distinct()
 def perform_create(self,s): self.check_business(s.validated_data['business']); s.save()
class Appointments(TenantViewSet):
 serializer_class=AppointmentSerializer
 def get_queryset(self): return Appointment.objects.filter(Q(customer=self.request.user)|Q(business__owner=self.request.user)|Q(business__memberships__user=self.request.user)).distinct()
 def perform_destroy(self,o):
  if o.customer_id!=self.request.user.id: self.check_business(o.business)
  o.status='cancelled'; o.save(update_fields=['status'])
router=DefaultRouter()
for p,v in [('businesses',Businesses),('services',Services),('staff',Staff),('availability',AvailabilityView),('appointments',Appointments)]: router.register(p,v,basename=p)
urlpatterns=[path('admin/',admin.site.urls),path('api/auth/register/',Register.as_view()),path('api/auth/token/',TokenObtainPairView.as_view()),path('api/auth/token/refresh/',TokenRefreshView.as_view()),path('api/',include(router.urls)),path('api/schema/',SpectacularAPIView.as_view()),path('api/docs/',SpectacularSwaggerView.as_view(url_name='schema'))]
