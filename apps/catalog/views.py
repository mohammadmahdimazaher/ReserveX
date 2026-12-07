from django.db.models import Q
from rest_framework import permissions, viewsets
from rest_framework.exceptions import PermissionDenied

from apps.businesses.models import Business
from .models import Service, StaffMember
from .serializers import ServiceSerializer, StaffSerializer


class PublicCatalogMixin:
    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.action in ("list", "retrieve"):
            queryset = queryset.filter(
                business__status=Business.Status.ACTIVE,
                active=True,
            )
            if self.request.user.is_authenticated:
                queryset = super().get_queryset().filter(
                    Q(business__status=Business.Status.ACTIVE) |
                    Q(business__memberships__user=self.request.user)
                )
            business_id = self.request.query_params.get("business")
            if business_id:
                queryset = queryset.filter(business_id=business_id)
            return queryset.distinct()

        if not self.request.user.is_authenticated:
            return queryset.none()
        return queryset.filter(business__memberships__user=self.request.user).distinct()

    def perform_create(self, serializer):
        business = serializer.validated_data["business"]
        if not business.memberships.filter(user=self.request.user).exists():
            raise PermissionDenied("You do not manage this business.")
        serializer.save()


class ServiceViewSet(PublicCatalogMixin, viewsets.ModelViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer


class StaffViewSet(PublicCatalogMixin, viewsets.ModelViewSet):
    queryset = StaffMember.objects.all()
    serializer_class = StaffSerializer
