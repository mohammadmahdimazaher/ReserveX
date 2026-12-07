from django.db.models import Q
from rest_framework import permissions, viewsets

from .models import Business
from .serializers import BusinessSerializer


class BusinessViewSet(viewsets.ModelViewSet):
    serializer_class = BusinessSerializer
    lookup_field = "slug"

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        if self.action in ("list", "retrieve"):
            queryset = Business.objects.filter(status=Business.Status.ACTIVE)
            if self.request.user.is_authenticated:
                queryset = Business.objects.filter(
                    Q(status=Business.Status.ACTIVE) |
                    Q(memberships__user=self.request.user)
                )
            return queryset.distinct()

        if not self.request.user.is_authenticated:
            return Business.objects.none()
        return Business.objects.filter(memberships__user=self.request.user).distinct()
