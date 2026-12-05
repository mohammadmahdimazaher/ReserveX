from django.db.models import Q
from rest_framework import permissions, viewsets

from apps.businesses.models import Business
from .models import Service, StaffMember
from .serializers import ServiceSerializer, StaffSerializer


class PublicCatalogMixin:
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset().filter(
            business__status=Business.Status.ACTIVE,
            active=True,
        )
        if self.request.user.is_authenticated:
            queryset = super().get_queryset().filter(
                Q(business__status=Business.Status.ACTIVE) |
                Q(business__memberships__user=self.request.user)
            )
        return queryset.distinct()


class ServiceViewSet(PublicCatalogMixin, viewsets.ModelViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer


class StaffViewSet(PublicCatalogMixin, viewsets.ModelViewSet):
    queryset = StaffMember.objects.all()
    serializer_class = StaffSerializer
