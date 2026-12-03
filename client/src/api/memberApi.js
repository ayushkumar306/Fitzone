import axiosClient from './axiosClient';

export async function fetchActivePlans() {
  const { data } = await axiosClient.get('/plans');
  return data.plans || [];
}

export async function submitContactInquiry(payload) {
  const { data } = await axiosClient.post('/contact', payload);
  return data;
}

export async function fetchMyMemberships() {
  const { data } = await axiosClient.get('/memberships/my');
  return data;
}

export async function fetchMembershipHistory() {
  const { data } = await axiosClient.get('/memberships/history');
  return data.memberships || [];
}

export async function requestMembershipRenewal(planId) {
  const { data } = await axiosClient.post('/memberships/renew', { planId });
  return data;
}

export async function fetchMyPayments() {
  const { data } = await axiosClient.get('/payments/my');
  return data.payments || [];
}

export async function fetchPaymentConfigStatus() {
  const { data } = await axiosClient.get('/payments/status');
  return data;
}

export async function createPaymentOrder(planId) {
  const { data } = await axiosClient.post('/payments/create-order', { planId });
  return data;
}

export async function verifyRazorpayPayment(payload) {
  const { data } = await axiosClient.post('/payments/verify', payload);
  return data;
}

export async function markRazorpayPaymentFailed(payload) {
  const { data } = await axiosClient.post('/payments/mark-failed', payload);
  return data;
}
