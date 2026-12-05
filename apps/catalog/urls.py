from rest_framework.routers import DefaultRouter
from .views import ServiceViewSet,StaffViewSet
router=DefaultRouter(); router.register("services",ServiceViewSet); router.register("staff",StaffViewSet)
urlpatterns=router.urls
