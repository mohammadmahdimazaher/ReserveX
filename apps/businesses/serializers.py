from rest_framework import serializers
from .models import Business,Membership
class BusinessSerializer(serializers.ModelSerializer):
 class Meta:
  model=Business; fields=("id","name","slug","description","timezone","email","phone","status","created_at"); read_only_fields=("id","created_at")
 def create(self,validated_data):
  obj=Business.objects.create(owner=self.context["request"].user,**validated_data)
  Membership.objects.create(business=obj,user=self.context["request"].user,role=Membership.Role.OWNER)
  return obj
