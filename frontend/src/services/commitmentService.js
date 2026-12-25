import { apiRequest } from './apiClient';

export const commitmentService = {
  list: (params) => apiRequest('/commitments', { params }),
  create: (payload) => apiRequest('/commitments', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/commitments/${id}`, { method: 'PUT', body: payload }),
  toggleStatus: (id, createNextOccurrence = false) =>
    apiRequest(`/commitments/${id}/toggle`, {
      method: 'PATCH',
      body: { create_next_occurrence: createNextOccurrence },
    }),
  remove: (id) => apiRequest(`/commitments/${id}`, { method: 'DELETE' }),
};
