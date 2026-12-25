import { apiRequest } from './apiClient';

export const goalService = {
  list: () => apiRequest('/goals'),
  create: (payload) => apiRequest('/goals', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/goals/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/goals/${id}`, { method: 'DELETE' }),
};
