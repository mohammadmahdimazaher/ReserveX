from rest_framework import viewsets,permissions
from .models import WorkingHours
from .serializers import WorkingHoursSerializer
class WorkingHoursViewSet(viewsets.ModelViewSet):
 serializer_class=WorkingHoursSerializer; permission_classes=[permissions.IsAuthenticated]
 def get_queryset(self): return WorkingHours.objects.filter(business__memberships__user=self.request.user).distinct()
