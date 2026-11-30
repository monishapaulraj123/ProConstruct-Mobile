import api from './api';
import { API_ERROR_TYPES, classifyApiError } from './apiError';

/**
 * ProConstruct Project API Service
 *
 * Connects to Construction-PMS Express endpoints:
 * - GET /api/projects
 * - GET /api/projects/:id
 *
 * Normalizes backend records safely without inventing missing fields.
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

export function normalizeProjectRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const id = raw.project_id ?? raw.id ?? null;
  const progressRaw = toNullableNumber(raw.overall_progress_percentage);
  const clampedProgress =
    progressRaw === null ? null : Math.max(0, Math.min(100, Math.round(progressRaw)));

  const statusFlag = toNullableNumber(raw.status);
  const projectStatus =
    toSafeText(raw.project_status) ||
    (statusFlag === 1 ? 'Active' : statusFlag === 0 ? 'Inactive' : '');

  const imageUrl = toSafeText(raw.image);

  return {
    id,
    code: toSafeText(raw.project_code) || (id ? `PRJ-${id}` : '—'),
    name: toSafeText(raw.project_name) || 'Untitled Project',
    clientId: raw.client_id ?? null,
    clientName:
      toSafeText(raw.client_name) || toSafeText(raw.master_client_name),
    constructionTypeId: raw.construction_type_id ?? null,
    constructionType:
      toSafeText(raw.construction_type_name) ||
      toSafeText(raw.master_type_name),
    projectType: toSafeText(raw.project_type_name),
    stageId: raw.construction_stage_id ?? null,
    currentStage:
      toSafeText(raw.construction_stage_name) ||
      toSafeText(raw.master_stage_name),
    supervisorId: raw.supervisor_id ?? null,
    supervisorName: toSafeText(raw.supervisor_name),
    location: toSafeText(raw.location),
    district: toSafeText(raw.district),
    state: toSafeText(raw.state),
    totalArea: toNullableNumber(raw.total_area),
    unit: toSafeText(raw.unit),
    estimatedBudget: toNullableNumber(raw.estimated_budget),
    progress: clampedProgress,
    status: projectStatus,
    recordActive: statusFlag === null ? null : statusFlag === 1,
    startDate: raw.start_date || null,
    expectedCompletion: raw.expected_completion_date || null,
    image:
      imageUrl.startsWith('http://') || imageUrl.startsWith('https://')
        ? imageUrl
        : null,
  };
}

function buildProjectQueryParams(params = {}) {
  const query = {};
  const allowedKeys = [
    'search',
    'client_id',
    'construction_type_id',
    'stage_id',
    'status',
  ];

  allowedKeys.forEach((key) => {
    const val = params[key];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      query[key] = typeof val === 'string' ? val.trim() : val;
    }
  });

  return query;
}

export const projectService = {
  async getProjects(params = {}) {
    try {
      const query = buildProjectQueryParams(params);
      const response = await api.get('/projects', { params: query });
      const payload = response?.data;

      if (payload?.success !== true || !Array.isArray(payload?.data)) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message: 'Received an unexpected response format while loading projects.',
        };
      }

      return payload.data.map(normalizeProjectRecord).filter(Boolean);
    } catch (error) {
      throw classifyApiError(error, 'projects');
    }
  },

  async getProjectById(id) {
    if (id === null || id === undefined || String(id).trim() === '') {
      throw {
        isClassifiedApiError: true,
        type: API_ERROR_TYPES.NOT_FOUND,
        status: 404,
        message: 'Project identifier is missing.',
      };
    }

    try {
      const response = await api.get(`/projects/${encodeURIComponent(String(id))}`);
      const payload = response?.data;

      if (
        payload?.success !== true ||
        !payload?.data ||
        typeof payload.data !== 'object'
      ) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message: 'Received an unexpected response format for project details.',
        };
      }

      const normalized = normalizeProjectRecord(payload.data);
      if (!normalized) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.NOT_FOUND,
          status: 404,
          message: 'Project not found.',
        };
      }

      return normalized;
    } catch (error) {
      throw classifyApiError(error, 'project');
    }
  },
};

export default projectService;
