from django.db.models import Q
from rest_framework import permissions, viewsets

from .models import Business
from .serializers import BusinessSerializer


class BusinessViewSet(viewsets.ModelViewSet):
    serializer_class = BusinessSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    lookup_field = "slug"

    def get_queryset(self):
        queryset = Business.objects.filter(status=Business.Status.ACTIVE)
        if self.request.user.is_authenticated:
            queryset = Business.objects.filter(
                Q(status=Business.Status.ACTIVE) |
                Q(memberships__user=self.request.user)
            )
        return queryset.distinct()
