from rest_framework import viewsets,permissions
from .models import Business
from .serializers import BusinessSerializer
class BusinessViewSet(viewsets.ModelViewSet):
 serializer_class=BusinessSerializer; permission_classes=[permissions.IsAuthenticated]; lookup_field="slug"
 def get_queryset(self): return Business.objects.filter(memberships__user=self.request.user).distinct()
