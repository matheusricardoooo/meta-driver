import { apiRequest } from './apiClient';

export const workDayService = {
  list: (params) => apiRequest('/work-days', { params }),
  create: (payload) => apiRequest('/work-days', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/work-days/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/work-days/${id}`, { method: 'DELETE' }),
};
