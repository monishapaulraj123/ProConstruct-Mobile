import api from './api';
import { API_ERROR_TYPES, classifyApiError } from './apiError';

function toSafeText(value) {
  if (typeof value !== 'string') return '';
  return value.trim();
}

function isActiveRecord(status) {
  if (status === undefined || status === null) return true;
  if (typeof status === 'boolean') return status;
  return Number(status) !== 0;
}

function normalizeClientOption(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.client_id ?? raw.id;
  if (!id) return null;
  const name = toSafeText(raw.client_name) || toSafeText(raw.company_name);
  if (!name) return null;

  const metaParts = [
    toSafeText(raw.client_code),
    toSafeText(raw.client_type),
    toSafeText(raw.company_name) !== name ? toSafeText(raw.company_name) : '',
  ].filter(Boolean);

  return {
    id: Number(id),
    label: name,
    subtitle: metaParts.join(' • '),
    isActive: isActiveRecord(raw.status),
  };
}

function normalizeConstructionTypeOption(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.construction_type_id ?? raw.id;
  if (!id) return null;
  const name = toSafeText(raw.construction_type_name);
  if (!name) return null;

  return {
    id: Number(id),
    label: name,
    subtitle: toSafeText(raw.construction_type_code),
    isActive: isActiveRecord(raw.status),
  };
}

function normalizeConstructionStageOption(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.stage_id ?? raw.construction_stage_id ?? raw.id;
  if (!id) return null;
  const name = toSafeText(raw.stage_name);
  if (!name) return null;

  const sequence =
    raw.stage_sequence !== undefined && raw.stage_sequence !== null
      ? `Stage ${raw.stage_sequence}`
      : '';
  const subtitle = [toSafeText(raw.stage_code), sequence]
    .filter(Boolean)
    .join(' • ');

  return {
    id: Number(id),
    label: name,
    subtitle,
    sequence: Number(raw.stage_sequence) || 0,
    isActive: isActiveRecord(raw.status),
  };
}

function normalizeSupervisorOption(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.employee_id ?? raw.id;
  if (!id) return null;

  const fullName = [toSafeText(raw.first_name), toSafeText(raw.last_name)]
    .filter(Boolean)
    .join(' ');
  const label = fullName || toSafeText(raw.employee_code) || `Employee #${id}`;
  const roleLabel =
    toSafeText(raw.employee_type_name) ||
    toSafeText(raw.master_type_name) ||
    toSafeText(raw.specialization) ||
    toSafeText(raw.service);

  const subtitle = [toSafeText(raw.employee_code), roleLabel]
    .filter(Boolean)
    .join(' • ');

  return {
    id: Number(id),
    label,
    subtitle,
    roleText: roleLabel.toLowerCase(),
    isActive: isActiveRecord(raw.status),
  };
}

function extractArrayResponse(response, resourceLabel) {
  const payload = response?.data;
  if (payload?.success !== true || !Array.isArray(payload?.data)) {
    throw {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.INVALID_RESPONSE,
      status: response?.status ?? null,
      message: `Received an unexpected response format while loading ${resourceLabel}.`,
    };
  }
  return payload.data;
}

export const masterDataService = {
  async getClients() {
    try {
      const response = await api.get('/clients');
      const rows = extractArrayResponse(response, 'clients');
      return rows
        .map(normalizeClientOption)
        .filter((item) => item && item.isActive);
    } catch (error) {
      throw classifyApiError(error, 'master-data');
    }
  },

  async getConstructionTypes() {
    try {
      const response = await api.get('/construction-types');
      const rows = extractArrayResponse(response, 'construction types');
      return rows
        .map(normalizeConstructionTypeOption)
        .filter((item) => item && item.isActive);
    } catch (error) {
      throw classifyApiError(error, 'master-data');
    }
  },

  async getConstructionStages() {
    try {
      const response = await api.get('/construction-stages');
      const rows = extractArrayResponse(response, 'construction stages');
      return rows
        .map(normalizeConstructionStageOption)
        .filter((item) => item && item.isActive)
        .sort((a, b) => a.sequence - b.sequence);
    } catch (error) {
      throw classifyApiError(error, 'master-data');
    }
  },

  async getSupervisors() {
    try {
      const response = await api.get('/employees', {
        params: { scope: 'dropdown' },
      });
      const rows = extractArrayResponse(response, 'supervisors');
      const activeEmployees = rows
        .map(normalizeSupervisorOption)
        .filter((item) => item && item.isActive);

      const supervisorMatches = activeEmployees.filter((emp) =>
        emp.roleText.includes('supervisor')
      );

      // Prefer employees designated as supervisors; fall back to all active staff
      return supervisorMatches.length > 0 ? supervisorMatches : activeEmployees;
    } catch (error) {
      throw classifyApiError(error, 'master-data');
    }
  },

  async getProjectFormMasterData() {
    const [clientsRes, typesRes, stagesRes, supervisorsRes] =
      await Promise.allSettled([
        this.getClients(),
        this.getConstructionTypes(),
        this.getConstructionStages(),
        this.getSupervisors(),
      ]);

    return {
      clients: {
        items: clientsRes.status === 'fulfilled' ? clientsRes.value : [],
        error: clientsRes.status === 'rejected' ? clientsRes.reason : null,
      },
      constructionTypes: {
        items: typesRes.status === 'fulfilled' ? typesRes.value : [],
        error: typesRes.status === 'rejected' ? typesRes.reason : null,
      },
      constructionStages: {
        items: stagesRes.status === 'fulfilled' ? stagesRes.value : [],
        error: stagesRes.status === 'rejected' ? stagesRes.reason : null,
      },
      supervisors: {
        items:
          supervisorsRes.status === 'fulfilled' ? supervisorsRes.value : [],
        error:
          supervisorsRes.status === 'rejected' ? supervisorsRes.reason : null,
      },
    };
  },
};

export default masterDataService;
