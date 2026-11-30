export const ALLOWED_PROJECT_STATUSES = Object.freeze([
  'Planning',
  'In Progress',
  'Near Completion',
  'Delayed',
  'On Hold',
  'Completed',
]);

export const ALLOWED_AREA_UNITS = Object.freeze([
  'sq.ft',
  'sq.m',
  'acres',
  'sq.yd',
]);

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidCalendarDate(dateStr) {
  if (!DATE_ONLY_REGEX.test(dateStr)) return false;
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function toDateInputString(value) {
  if (!value) return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return '';
    if (DATE_ONLY_REGEX.test(trimmed)) {
      return isValidCalendarDate(trimmed) ? trimmed : '';
    }
    const isoPrefixMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})T/);
    if (isoPrefixMatch) {
      // Handle UTC-midnight ISO timestamps safely while preserving calendar date
      const parsed = new Date(trimmed);
      if (!Number.isNaN(parsed.getTime())) {
        const year = parsed.getFullYear();
        const month = String(parsed.getMonth() + 1).padStart(2, '0');
        const day = String(parsed.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
      return isoPrefixMatch[1];
    }
  }

  const dateObj = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dateObj.getTime())) return '';
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function trimString(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function parsePositiveId(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export function validateProjectForm(values = {}, { mode = 'create' } = {}) {
  const errors = {};

  const projectName = trimString(values.project_name);
  if (!projectName) {
    errors.project_name = 'Project name is required.';
  } else if (projectName.length > 150) {
    errors.project_name = 'Project name must be 150 characters or fewer.';
  }

  const projectCode = trimString(values.project_code);
  if (mode === 'edit' && !projectCode) {
    errors.project_code = 'Project code cannot be empty when editing.';
  } else if (projectCode.length > 50) {
    errors.project_code = 'Project code must be 50 characters or fewer.';
  }

  const lengthRules = [
    ['project_type_name', 100, 'Project type'],
    ['client_name', 150, 'Client name'],
    ['construction_type_name', 100, 'Construction type'],
    ['construction_stage_name', 100, 'Construction stage'],
    ['supervisor_name', 150, 'Supervisor name'],
    ['location', 150, 'Location'],
    ['district', 100, 'District'],
    ['state', 100, 'State'],
    ['unit', 30, 'Area unit'],
  ];

  lengthRules.forEach(([field, maxLen, label]) => {
    const val = trimString(values[field]);
    if (val.length > maxLen) {
      errors[field] = `${label} must be ${maxLen} characters or fewer.`;
    }
  });

  const totalAreaRaw = trimString(values.total_area);
  if (totalAreaRaw !== '') {
    const areaNum = Number(totalAreaRaw);
    if (!Number.isFinite(areaNum) || areaNum < 0) {
      errors.total_area = 'Total area must be a valid number (0 or greater).';
    }
  }

  const budgetRaw = trimString(values.estimated_budget);
  if (budgetRaw !== '') {
    const budgetNum = Number(budgetRaw);
    if (!Number.isFinite(budgetNum) || budgetNum < 0) {
      errors.estimated_budget =
        'Estimated budget must be a valid amount (0 or greater).';
    }
  }

  const progressRaw = trimString(values.overall_progress_percentage);
  if (progressRaw !== '') {
    const progressNum = Number(progressRaw);
    if (
      !Number.isFinite(progressNum) ||
      !Number.isInteger(progressNum) ||
      progressNum < 0 ||
      progressNum > 100
    ) {
      errors.overall_progress_percentage =
        'Progress must be a whole number between 0 and 100.';
    }
  }

  const projectStatus = trimString(values.project_status);
  if (projectStatus && !ALLOWED_PROJECT_STATUSES.includes(projectStatus)) {
    errors.project_status = 'Please choose a valid project status.';
  }

  const startDate = trimString(values.start_date);
  const expectedDate = trimString(values.expected_completion_date);

  const isStartValid = !startDate || isValidCalendarDate(startDate);
  if (!isStartValid) {
    errors.start_date = 'Start date must be a valid YYYY-MM-DD date.';
  }

  const isExpectedValid = !expectedDate || isValidCalendarDate(expectedDate);
  if (!isExpectedValid) {
    errors.expected_completion_date =
      'Expected completion date must be a valid YYYY-MM-DD date.';
  }

  if (
    startDate &&
    expectedDate &&
    isStartValid &&
    isExpectedValid &&
    expectedDate < startDate
  ) {
    errors.expected_completion_date =
      'Expected completion date must be on or after the start date.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildProjectPayload(values = {}, { mode = 'create' } = {}) {
  const projectCode = trimString(values.project_code);
  const totalAreaRaw = trimString(values.total_area);
  const budgetRaw = trimString(values.estimated_budget);
  const progressRaw = trimString(values.overall_progress_percentage);

  const clientId = parsePositiveId(values.client_id);
  const constructionTypeId = parsePositiveId(values.construction_type_id);
  const stageId = parsePositiveId(values.construction_stage_id);
  const supervisorId = parsePositiveId(values.supervisor_id);

  const payload = {
    project_name: trimString(values.project_name),
    client_id: clientId,
    client_name: trimString(values.client_name) || null,
    construction_type_id: constructionTypeId,
    construction_type_name: trimString(values.construction_type_name) || null,
    project_type_name: trimString(values.project_type_name) || null,
    construction_stage_id: stageId,
    construction_stage_name: trimString(values.construction_stage_name) || null,
    supervisor_id: supervisorId,
    supervisor_name: trimString(values.supervisor_name) || null,
    location: trimString(values.location) || null,
    district: trimString(values.district) || null,
    state: trimString(values.state) || null,
    total_area: totalAreaRaw === '' ? null : Number(totalAreaRaw),
    unit: trimString(values.unit) || 'sq.ft',
    estimated_budget: budgetRaw === '' ? null : Number(budgetRaw),
    overall_progress_percentage:
      progressRaw === '' ? 0 : Math.round(Number(progressRaw)),
    project_status: trimString(values.project_status) || 'Planning',
    start_date: trimString(values.start_date) || null,
    expected_completion_date:
      trimString(values.expected_completion_date) || null,
    status: values.status === false ? 0 : 1,
  };

  if (mode === 'create') {
    if (projectCode) {
      payload.project_code = projectCode;
    }
  } else if (projectCode) {
    payload.project_code = projectCode;
  }

  return payload;
}

export function validateSupervisorProgressForm(values = {}) {
  const errors = {};

  const progressRaw = trimString(values.overall_progress_percentage);
  if (progressRaw === '') {
    errors.overall_progress_percentage = 'Progress percentage is required.';
  } else if (!/^\d+$/.test(progressRaw)) {
    errors.overall_progress_percentage =
      'Progress must be a whole number between 0 and 100.';
  } else {
    const progressNum = Number(progressRaw);
    if (!Number.isInteger(progressNum) || progressNum < 0 || progressNum > 100) {
      errors.overall_progress_percentage =
        'Progress must be a whole number between 0 and 100.';
    }
  }

  const stageVal = values.construction_stage_id;
  if (stageVal !== null && stageVal !== undefined && stageVal !== '') {
    const stageId = parsePositiveId(stageVal);
    if (!stageId) {
      errors.construction_stage_id = 'Please select a valid construction stage.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildSupervisorProgressPayload(values = {}) {
  const progressRaw = trimString(values.overall_progress_percentage);
  const stageId = parsePositiveId(values.construction_stage_id);

  const payload = {
    overall_progress_percentage: Number(progressRaw),
  };

  if (stageId) {
    payload.construction_stage_id = stageId;
  }

  return payload;
}
