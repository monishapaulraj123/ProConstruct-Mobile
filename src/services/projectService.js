import api from './api';

/**
 * Project Service Stubs (Stage 3+ Target: /api/projects/*, /api/dashboard/*)
 * Not active in Stage 2.
 */
export const projectService = {
  getAll: (params) => api.get('/projects', { params }),
  getById: (id) => api.get(`/projects/${id}`),
  getDashboardStats: () => api.get('/dashboard/stats'),
  getClientDashboardStats: (userId) =>
    api.get(`/dashboard/client-stats/${userId || ''}`),
};

export default projectService;
