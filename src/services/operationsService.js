import api from './api';
import { API_ERROR_TYPES, classifyApiError } from './apiError';

/**
 * ProConstruct Attendance & Operations Services
 *
 * Stage 8 connects Worker attendance endpoints:
 * - GET  /api/attendance/worker/today
 * - POST /api/attendance/worker/check-in
 * - POST /api/attendance/worker/check-out
 * - GET  /api/attendance/worker/history
 */

function toNullableNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function toSafeText(value) {
  if (typeof value !== 'string') return '';
  return value.trim();
}

export function normalizeAttendanceRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;

  return {
    id: raw.attendance_id ?? raw.id ?? null,
    siteId: raw.site_id ?? null,
    siteName: toSafeText(raw.site_name),
    siteCode: toSafeText(raw.site_code),
    date: raw.date || null,
    checkInAt: raw.check_in_at || null,
    checkOutAt: raw.check_out_at || null,
    hoursWorked: toNullableNumber(raw.hours_worked),
    status: toSafeText(raw.status) || 'Present',
    isLate: Boolean(raw.is_late === 1 || raw.is_late === true),
    remarks: toSafeText(raw.remarks),
  };
}

export function normalizeWorkerSiteInfo(raw) {
  if (!raw || typeof raw !== 'object') return null;

  return {
    assignmentId: raw.assignment_id ?? null,
    assignedDate: raw.assigned_date || null,
    siteId: raw.site_id ?? null,
    siteCode: toSafeText(raw.site_code),
    siteName: toSafeText(raw.site_name),
    address: toSafeText(raw.address),
    workingStartTime: toSafeText(raw.working_start_time),
    workingEndTime: toSafeText(raw.working_end_time),
    supervisorName: toSafeText(raw.supervisor_name),
    projectId: raw.project_id ?? null,
    projectName: toSafeText(raw.project_name),
    projectCode: toSafeText(raw.project_code),
    currentStage: toSafeText(raw.construction_stage_name),
    progress: toNullableNumber(raw.overall_progress_percentage),
  };
}

export const attendanceService = {
  async getWorkerTodayAttendance() {
    try {
      const response = await api.get('/attendance/worker/today');
      const payload = response?.data;

      if (payload?.success !== true) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message: 'Received an unexpected response while loading attendance.',
        };
      }

      const rawSummary = payload.summary;
      const summary =
        rawSummary && typeof rawSummary === 'object'
          ? {
              totalDays: toNullableNumber(rawSummary.totalDays) ?? 0,
              checkedOutDays: toNullableNumber(rawSummary.checkedOutDays) ?? 0,
              lateDays: toNullableNumber(rawSummary.lateDays) ?? 0,
              totalHoursWorked: toNullableNumber(rawSummary.totalHoursWorked) ?? 0,
            }
          : null;

      return {
        worker: payload.worker || null,
        assignedSite: normalizeWorkerSiteInfo(payload.assignedSite),
        todayRecord: normalizeAttendanceRecord(payload.todayRecord),
        summary,
        todayDate: payload.todayDate || null,
      };
    } catch (error) {
      throw classifyApiError(error, 'attendance');
    }
  },

  async workerCheckIn() {
    try {
      const response = await api.post('/attendance/worker/check-in', {});
      const payload = response?.data;

      if (
        payload?.success !== true ||
        !payload?.attendance ||
        typeof payload.attendance !== 'object'
      ) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message: 'Check-in completed, but the server returned an unexpected response.',
        };
      }

      return {
        message: toSafeText(payload.message) || 'Check-in recorded successfully.',
        attendance: normalizeAttendanceRecord(payload.attendance),
      };
    } catch (error) {
      throw classifyApiError(error, 'attendance-checkin');
    }
  },

  async workerCheckOut() {
    try {
      const response = await api.post('/attendance/worker/check-out', {});
      const payload = response?.data;

      if (
        payload?.success !== true ||
        !payload?.attendance ||
        typeof payload.attendance !== 'object'
      ) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message: 'Check-out completed, but the server returned an unexpected response.',
        };
      }

      return {
        message: toSafeText(payload.message) || 'Check-out recorded successfully.',
        hoursWorked: toNullableNumber(payload.hoursWorked),
        attendance: normalizeAttendanceRecord(payload.attendance),
      };
    } catch (error) {
      throw classifyApiError(error, 'attendance-checkout');
    }
  },

  async getWorkerAttendanceHistory(params = {}) {
    try {
      const query = {};
      if (typeof params.status === 'string' && params.status.trim() !== '') {
        query.status = params.status.trim();
      }
      if (params.limit !== undefined && params.limit !== null && String(params.limit).trim() !== '') {
        query.limit = Number(params.limit);
      }

      const response = await api.get('/attendance/worker/history', {
        params: query,
      });
      const payload = response?.data;

      if (payload?.success !== true || !Array.isArray(payload?.history)) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message: 'Received an unexpected response while loading attendance history.',
        };
      }

      return {
        history: payload.history.map(normalizeAttendanceRecord).filter(Boolean),
        todayDate: payload.todayDate || null,
      };
    } catch (error) {
      throw classifyApiError(error, 'attendance-history');
    }
  },

  // Legacy stubs kept for compatibility with non-Stage-8 references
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
