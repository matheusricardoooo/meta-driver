import { apiRequest } from './apiClient';

export const authService = {
  checkHealth: () => apiRequest('/health', { auth: false }),
  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: payload, auth: false }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  getProfile: () => apiRequest('/auth/me'),
  updateProfile: (payload) => apiRequest('/auth/profile', { method: 'PUT', body: payload }),
};
