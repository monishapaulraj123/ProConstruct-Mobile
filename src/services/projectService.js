import api from './api';
import { isProductionEnvironment } from '../config/apiConfig';
import { API_ERROR_TYPES, classifyApiError } from './apiError';

/**
 * ProConstruct Project API Service
 *
 * Connects to Construction-PMS Express endpoints:
 * - GET /api/projects (Admin)
 * - GET /api/projects/:id (Admin)
 * - POST /api/projects (Admin)
 * - PUT /api/projects/:id (Admin)
 * - GET /api/projects/supervisor/assigned (Supervisor)
 * - GET /api/projects/supervisor/assigned/:id (Supervisor)
 * - PATCH /api/projects/supervisor/assigned/:id/progress (Supervisor)
 *
 * Normalizes backend records safely without inventing missing fields.
 */

function assertWriteEnvironmentSafe() {
  const allowOverride =
    process.env.EXPO_PUBLIC_ALLOW_PRODUCTION_WRITES === 'true';

  if (isProductionEnvironment() && !allowOverride) {
    throw {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.PRODUCTION_WRITE_BLOCKED,
      status: null,
      message:
        'Project create/edit writes are blocked against the production URL until Stage 5 backend security is deployed. Set EXPO_PUBLIC_API_BASE_URL in .env to your local Stage 5 backend (for example http://10.0.2.2:5000/api or http://<PC_LAN_IP>:5000/api) and restart Expo.',
    };
  }
}

function parseSingleProjectResponse(response, fallbackMessage) {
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
      message: fallbackMessage,
    };
  }

  const normalized = normalizeProjectRecord(payload.data);
  if (!normalized) {
    throw {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.INVALID_RESPONSE,
      status: response?.status ?? null,
      message: fallbackMessage,
    };
  }

  return normalized;
}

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
    updatedAt: raw.updated_at || null,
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
      return parseSingleProjectResponse(
        response,
        'Received an unexpected response format for project details.'
      );
    } catch (error) {
      throw classifyApiError(error, 'project');
    }
  },

  async createProject(projectData) {
    try {
      assertWriteEnvironmentSafe();
      const response = await api.post('/projects', projectData);
      return parseSingleProjectResponse(
        response,
        'Project was created, but the server returned an unexpected response.'
      );
    } catch (error) {
      throw classifyApiError(error, 'project-create');
    }
  },

  async updateProject(id, projectData) {
    if (id === null || id === undefined || String(id).trim() === '') {
      throw {
        isClassifiedApiError: true,
        type: API_ERROR_TYPES.NOT_FOUND,
        status: 404,
        message: 'Project identifier is missing.',
      };
    }

    try {
      assertWriteEnvironmentSafe();
      const response = await api.put(
        `/projects/${encodeURIComponent(String(id))}`,
        projectData
      );
      return parseSingleProjectResponse(
        response,
        'Project was updated, but the server returned an unexpected response.'
      );
    } catch (error) {
      throw classifyApiError(error, 'project-update');
    }
  },

  async getSupervisorProjects(params = {}) {
    try {
      const query = {};
      if (typeof params.search === 'string' && params.search.trim() !== '') {
        query.search = params.search.trim();
      }
      const response = await api.get('/projects/supervisor/assigned', {
        params: query,
      });
      const payload = response?.data;

      if (payload?.success !== true || !Array.isArray(payload?.data)) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message:
            'Received an unexpected response format while loading assigned projects.',
        };
      }

      return payload.data.map(normalizeProjectRecord).filter(Boolean);
    } catch (error) {
      throw classifyApiError(error, 'projects');
    }
  },

  async getSupervisorProjectById(id) {
    if (id === null || id === undefined || String(id).trim() === '') {
      throw {
        isClassifiedApiError: true,
        type: API_ERROR_TYPES.NOT_FOUND,
        status: 404,
        message: 'Project identifier is missing.',
      };
    }

    try {
      const response = await api.get(
        `/projects/supervisor/assigned/${encodeURIComponent(String(id))}`
      );
      return parseSingleProjectResponse(
        response,
        'Received an unexpected response format for assigned project details.'
      );
    } catch (error) {
      throw classifyApiError(error, 'project');
    }
  },

  async updateSupervisorProjectProgress(id, progressData = {}) {
    if (id === null || id === undefined || String(id).trim() === '') {
      throw {
        isClassifiedApiError: true,
        type: API_ERROR_TYPES.NOT_FOUND,
        status: 404,
        message: 'Project identifier is missing.',
      };
    }

    const sanitizedPayload = {};
    if (
      progressData.overall_progress_percentage !== undefined &&
      progressData.overall_progress_percentage !== null &&
      String(progressData.overall_progress_percentage).trim() !== ''
    ) {
      sanitizedPayload.overall_progress_percentage = Math.round(
        Number(progressData.overall_progress_percentage)
      );
    }

    if (
      progressData.construction_stage_id !== undefined &&
      progressData.construction_stage_id !== null &&
      String(progressData.construction_stage_id).trim() !== ''
    ) {
      sanitizedPayload.construction_stage_id = Number(
        progressData.construction_stage_id
      );
    }

    try {
      const response = await api.patch(
        `/projects/supervisor/assigned/${encodeURIComponent(String(id))}/progress`,
        sanitizedPayload
      );
      return parseSingleProjectResponse(
        response,
        'Progress was saved, but the server returned an unexpected response.'
      );
    } catch (error) {
      throw classifyApiError(error, 'project-progress');
    }
  },

  async getWorkerAssignedSites() {
    try {
      const response = await api.get('/projects/worker/assigned');
      const payload = response?.data;

      if (payload?.success !== true || !Array.isArray(payload?.data)) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message:
            'Received an unexpected response format while loading assigned site information.',
        };
      }

      const assignments = payload.data
        .map((raw, idx) => {
          if (!raw || typeof raw !== 'object') return null;
          const progressRaw = toNullableNumber(raw.overall_progress_percentage);
          return {
            key: raw.project_id
              ? `proj-${raw.project_id}`
              : raw.site_id
                ? `site-${raw.site_id}`
                : `asn-${idx}`,
            assignmentSource: toSafeText(raw.assignment_source),
            siteId: raw.site_id ?? null,
            siteCode: toSafeText(raw.site_code),
            siteName: toSafeText(raw.site_name),
            siteAddress: toSafeText(raw.site_address) || toSafeText(raw.location),
            workingStartTime: toSafeText(raw.working_start_time),
            workingEndTime: toSafeText(raw.working_end_time),
            assignedDate: raw.assigned_date || null,
            projectId: raw.project_id ?? null,
            code: toSafeText(raw.project_code),
            name: toSafeText(raw.project_name) || toSafeText(raw.site_name) || 'Assigned Site',
            constructionType: toSafeText(raw.construction_type_name),
            currentStage: toSafeText(raw.construction_stage_name),
            supervisorName: toSafeText(raw.supervisor_name),
            location: toSafeText(raw.location),
            district: toSafeText(raw.district),
            state: toSafeText(raw.state),
            progress:
              progressRaw === null
                ? null
                : Math.max(0, Math.min(100, Math.round(progressRaw))),
            status: toSafeText(raw.project_status),
            startDate: raw.start_date || null,
            expectedCompletion: raw.expected_completion_date || null,
            serviceName: toSafeText(raw.service_name),
            roleInProject: toSafeText(raw.role_in_project),
          };
        })
        .filter(Boolean);

      return {
        assignments,
        primarySite: payload.site || null,
      };
    } catch (error) {
      throw classifyApiError(error, 'worker-projects');
    }
  },
};

export default projectService;
