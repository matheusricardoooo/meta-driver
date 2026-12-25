import { apiRequest } from './apiClient';

export const dashboardService = {
  getSummary: (period = 'week') => apiRequest('/dashboard', { params: { period } }),
};
