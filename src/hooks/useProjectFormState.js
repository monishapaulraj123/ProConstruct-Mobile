import { useCallback, useEffect, useRef, useState } from 'react';
import { API_ERROR_TYPES, masterDataService } from '../services';
import {
  toDateInputString,
  validateProjectForm,
} from '../utils/projectFormValidators';

export function createEmptyProjectValues() {
  return {
    project_name: '',
    project_code: '',
    project_type_name: '',
    client_id: null,
    client_name: '',
    construction_type_id: null,
    construction_type_name: '',
    construction_stage_id: null,
    construction_stage_name: '',
    supervisor_id: null,
    supervisor_name: '',
    location: '',
    district: '',
    state: '',
    total_area: '',
    unit: 'sq.ft',
    estimated_budget: '',
    overall_progress_percentage: '0',
    project_status: 'Planning',
    start_date: '',
    expected_completion_date: '',
    status: true,
  };
}

export function mapProjectToFormValues(project) {
  if (!project) return createEmptyProjectValues();
  return {
    project_name: project.name && project.name !== 'Untitled Project' ? project.name : '',
    project_code: project.code && project.code !== '—' ? project.code : '',
    project_type_name: project.projectType || '',
    client_id: project.clientId ?? null,
    client_name: project.clientName || '',
    construction_type_id: project.constructionTypeId ?? null,
    construction_type_name: project.constructionType || '',
    construction_stage_id: project.stageId ?? null,
    construction_stage_name: project.currentStage || '',
    supervisor_id: project.supervisorId ?? null,
    supervisor_name: project.supervisorName || '',
    location: project.location || '',
    district: project.district || '',
    state: project.state || '',
    total_area:
      project.totalArea !== null && project.totalArea !== undefined
        ? String(project.totalArea)
        : '',
    unit: project.unit || 'sq.ft',
    estimated_budget:
      project.estimatedBudget !== null && project.estimatedBudget !== undefined
        ? String(project.estimatedBudget)
        : '',
    overall_progress_percentage:
      project.progress !== null && project.progress !== undefined
        ? String(project.progress)
        : '0',
    project_status: project.status || 'Planning',
    start_date: toDateInputString(project.startDate),
    expected_completion_date: toDateInputString(project.expectedCompletion),
    status: project.recordActive !== false,
  };
}

export function useProjectFormState({
  mode = 'create',
  isAdmin = false,
  initialValues = null,
} = {}) {
  const [values, setValues] = useState(
    () => initialValues || createEmptyProjectValues()
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitErrorDetails, setSubmitErrorDetails] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [masterData, setMasterData] = useState({
    clients: { items: [], error: null },
    constructionTypes: { items: [], error: null },
    constructionStages: { items: [], error: null },
    supervisors: { items: [], error: null },
  });
  const [masterLoading, setMasterLoading] = useState(false);

  const isMountedRef = useRef(true);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadMasterData = useCallback(async () => {
    if (!isAdmin) return;
    setMasterLoading(true);
    try {
      const data = await masterDataService.getProjectFormMasterData();
      if (isMountedRef.current) {
        setMasterData(data);
      }
    } finally {
      if (isMountedRef.current) {
        setMasterLoading(false);
      }
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return undefined;
    const timer = setTimeout(() => {
      loadMasterData();
    }, 0);
    return () => clearTimeout(timer);
  }, [isAdmin, loadMasterData]);

  const setField = useCallback((field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setSubmitError('');
    setSubmitErrorDetails([]);
  }, []);

  const selectMasterOption = useCallback((idField, nameField, option) => {
    setValues((prev) => ({
      ...prev,
      [idField]: option ? option.id : null,
      [nameField]: option ? option.label : '',
    }));
    setErrors((prev) => {
      if (!prev[nameField]) return prev;
      const next = { ...prev };
      delete next[nameField];
      return next;
    });
    setSubmitError('');
    setSubmitErrorDetails([]);
  }, []);

  const resetValues = useCallback((nextValues) => {
    setValues(nextValues || createEmptyProjectValues());
    setErrors({});
    setSubmitError('');
    setSubmitErrorDetails([]);
  }, []);

  const validate = useCallback(() => {
    const result = validateProjectForm(values, { mode });
    setErrors(result.errors);
    if (!result.isValid) {
      const firstError = Object.values(result.errors)[0];
      setSubmitError(firstError || 'Please fix the highlighted form errors.');
    }
    return result.isValid;
  }, [values, mode]);

  const runSubmit = useCallback(async (submitFn) => {
    if (isSubmittingRef.current) return { ok: false, duplicate: true };
    isSubmittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    setSubmitErrorDetails([]);

    try {
      const saved = await submitFn();
      return { ok: true, data: saved };
    } catch (error) {
      if (isMountedRef.current) {
        setSubmitError(error?.message || 'Unable to save project.');
        setSubmitErrorDetails(Array.isArray(error?.details) ? error.details : []);
        if (error?.type === API_ERROR_TYPES.CONFLICT) {
          setErrors((prev) => ({
            ...prev,
            project_code:
              error?.message || 'This project code is already in use.',
          }));
        }
      }
      return { ok: false, error };
    } finally {
      isSubmittingRef.current = false;
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  }, []);

  return {
    values,
    errors,
    submitError,
    submitErrorDetails,
    submitting,
    masterData,
    masterLoading,
    loadMasterData,
    setField,
    selectMasterOption,
    resetValues,
    validate,
    runSubmit,
  };
}
