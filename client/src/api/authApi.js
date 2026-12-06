import axiosClient from './axiosClient';

export async function registerUser(payload) {
  const { data } = await axiosClient.post('/api/auth/register', payload);
  return data;
}

export async function loginUser(payload) {
  const { data } = await axiosClient.post('/api/auth/login', payload);
  return data;
}

export async function logoutUser() {
  const { data } = await axiosClient.post('/api/auth/logout');
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await axiosClient.get('/api/auth/me');
  return data;
}

export async function updateCurrentUserProfile(payload) {
  const { data } = await axiosClient.patch('/api/auth/me', payload);
  return data;
}

export async function requestPasswordReset(payload) {
  const { data } = await axiosClient.post('/api/auth/forgot-password', payload);
  return data;
}

export async function submitPasswordReset(payload) {
  const { data } = await axiosClient.post('/api/auth/reset-password', payload);
  return data;
}
