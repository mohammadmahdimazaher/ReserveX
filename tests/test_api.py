from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from businesses.models import Business

class ApiSmokeTests(TestCase):
 def setUp(self):
  self.user=get_user_model().objects.create_user(username='owner',email='owner@example.com',password='StrongPass123!')
  self.client=APIClient(); self.client.force_authenticate(self.user)
 def test_owner_can_create_business(self):
  response=self.client.post('/api/businesses/',{'name':'Demo Studio'},format='json')
  self.assertEqual(response.status_code,201)
  self.assertEqual(Business.objects.get().owner,self.user)
 def test_businesses_are_tenant_scoped(self):
  other=get_user_model().objects.create_user(username='other',email='other@example.com',password='StrongPass123!')
  Business.objects.create(owner=other,name='Private business')
  response=self.client.get('/api/businesses/')
  self.assertEqual(response.data['count'],0)
