import axiosClient from './axiosClient';

export async function fetchAdminDashboard() {
  const { data } = await axiosClient.get('/api/admin/dashboard');
  return data;
}

export async function fetchAdminUsers(params = {}) {
  const { data } = await axiosClient.get('/api/admin/users', { params });
  return data;
}

export async function toggleAdminUserStatus(userId, isActive) {
  const { data } = await axiosClient.patch(`/api/admin/users/${userId}/status`, { isActive });
  return data;
}

export async function fetchAdminMemberships(params = {}) {
  const { data } = await axiosClient.get('/api/admin/memberships', { params });
  return data;
}

export async function updateAdminMembershipStatus(membershipId, payload) {
  const { data } = await axiosClient.patch(`/api/admin/memberships/${membershipId}/status`, payload);
  return data;
}

export async function fetchAdminPlans() {
  const { data } = await axiosClient.get('/api/admin/plans');
  return data.plans || [];
}

export async function createAdminPlan(payload) {
  const { data } = await axiosClient.post('/api/admin/plans', payload);
  return data;
}

export async function updateAdminPlan(planId, payload) {
  const { data } = await axiosClient.patch(`/api/admin/plans/${planId}`, payload);
  return data;
}

export async function fetchAdminPayments(params = {}) {
  const { data } = await axiosClient.get('/api/admin/payments', { params });
  return data;
}

export async function fetchAdminContacts(params = {}) {
  const { data } = await axiosClient.get('/api/admin/contacts', { params });
  return data;
}

export async function updateAdminContactStatus(contactId, status) {
  const { data } = await axiosClient.patch(`/api/admin/contacts/${contactId}`, { status });
  return data;
}
