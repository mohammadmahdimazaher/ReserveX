from rest_framework import serializers
from .models import WorkingHours


class WorkingHoursSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkingHours
        fields = "__all__"

    def validate(self, attrs):
        business = attrs.get("business", getattr(self.instance, "business", None))
        staff = attrs.get("staff", getattr(self.instance, "staff", None))
        if staff and business and staff.business_id != business.id:
            raise serializers.ValidationError({"staff": "Staff member must belong to the selected business."})
        return attrs
