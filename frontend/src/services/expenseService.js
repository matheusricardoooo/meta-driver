import { apiRequest } from './apiClient';

export const expenseService = {
  list: (params) => apiRequest('/expenses', { params }),
  create: (payload) => apiRequest('/expenses', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/expenses/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/expenses/${id}`, { method: 'DELETE' }),
};
