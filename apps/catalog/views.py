from rest_framework import viewsets,permissions
from .models import Service,StaffMember
from .serializers import ServiceSerializer,StaffSerializer
class ScopedMixin:
 def get_queryset(self): return super().get_queryset().filter(business__memberships__user=self.request.user).distinct()
class ServiceViewSet(ScopedMixin,viewsets.ModelViewSet):
 queryset=Service.objects.all(); serializer_class=ServiceSerializer; permission_classes=[permissions.IsAuthenticated]
class StaffViewSet(ScopedMixin,viewsets.ModelViewSet):
 queryset=StaffMember.objects.all(); serializer_class=StaffSerializer; permission_classes=[permissions.IsAuthenticated]
