from rest_framework import permissions, viewsets
from rest_framework.exceptions import PermissionDenied

from apps.businesses.models import Business
from .models import WorkingHours
from .serializers import WorkingHoursSerializer


class WorkingHoursViewSet(viewsets.ModelViewSet):
    serializer_class = WorkingHoursSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = WorkingHours.objects.select_related("business", "staff")
        if self.action in ("list", "retrieve"):
            queryset = queryset.filter(business__status=Business.Status.ACTIVE)
            business_id = self.request.query_params.get("business")
            if business_id:
                queryset = queryset.filter(business_id=business_id)
            return queryset

        if not self.request.user.is_authenticated:
            return queryset.none()
        return queryset.filter(business__memberships__user=self.request.user).distinct()

    def perform_create(self, serializer):
        business = serializer.validated_data["business"]
        if not business.memberships.filter(user=self.request.user).exists():
            raise PermissionDenied("You do not manage this business.")
        serializer.save()
