import api from './api';
import { API_ERROR_TYPES, classifyApiError } from './apiError';
import { normalizeProjectRecord } from './projectService';

/**
 * ProConstruct Dashboard API Service
 *
 * Connects to Construction-PMS Express endpoint:
 * - GET /api/dashboard/stats (ADMIN only)
 *
 * Never falls back to mock data on API failure.
 */

function toSafeCount(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

export const dashboardService = {
  async getAdminDashboardStats() {
    try {
      const response = await api.get('/dashboard/stats');
      const payload = response?.data;

      if (
        payload?.success !== true ||
        !payload?.stats ||
        typeof payload.stats !== 'object'
      ) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message: 'Received an unexpected response format for dashboard stats.',
        };
      }

      const rawStats = payload.stats;
      const stats = {
        totalClients: toSafeCount(rawStats.total_clients),
        totalProjects: toSafeCount(rawStats.total_projects),
        activeProjects: toSafeCount(rawStats.active_projects),
        totalSuppliers: toSafeCount(rawStats.total_suppliers),
        totalItems: toSafeCount(rawStats.total_items),
        totalProperties: toSafeCount(rawStats.total_properties),
        totalBuyRequests: toSafeCount(rawStats.total_buy_requests),
        totalSellRequests: toSafeCount(rawStats.total_sell_requests),
        totalTransactions: toSafeCount(rawStats.total_transactions),
      };

      const recentProjects = Array.isArray(payload.recent_projects)
        ? payload.recent_projects.map(normalizeProjectRecord).filter(Boolean)
        : [];

      return {
        stats,
        recentProjects,
        cached: Boolean(payload.cached),
      };
    } catch (error) {
      throw classifyApiError(error, 'dashboard');
    }
  },
};

export default dashboardService;
