from rest_framework import serializers
from .models import Service,StaffMember
class ServiceSerializer(serializers.ModelSerializer):
 class Meta: model=Service; fields="__all__"; read_only_fields=("id",)
class StaffSerializer(serializers.ModelSerializer):
 class Meta: model=StaffMember; fields="__all__"; read_only_fields=("id",)
