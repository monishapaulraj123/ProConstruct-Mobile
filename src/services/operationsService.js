import api from './api';

/**
 * Attendance & Inventory Service Stubs (Stage 3+ Target)
 * Not active in Stage 2.
 */
export const attendanceService = {
  getToday: () => api.get('/attendance/today'),
  getSiteWorkersToday: (params) =>
    api.get('/attendance/site-workers-today', { params }),
  getDashboard: () => api.get('/attendance/dashboard'),
  getHistory: (params) => api.get('/attendance/history', { params }),
};

export const inventoryService = {
  getDashboard: () => api.get('/inventory/dashboard'),
  getMaterials: (params) => api.get('/inventory/materials', { params }),
  getAllocations: () => api.get('/inventory/allocations'),
};
