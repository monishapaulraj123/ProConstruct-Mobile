/**
 * ProConstruct API Error Classifier
 *
 * Translates Axios / backend HTTP errors into clean, user-friendly messages.
 * Never exposes tokens, passwords, stack traces, or SQL details.
 */

export const API_ERROR_TYPES = Object.freeze({
  AUTH_ERROR: 'AUTH_ERROR',
  INVALID_SESSION: 'INVALID_SESSION',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  CONFLICT: 'CONFLICT',
  PRODUCTION_WRITE_BLOCKED: 'PRODUCTION_WRITE_BLOCKED',
  RATE_LIMITED: 'RATE_LIMITED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  BACKEND_UNAVAILABLE: 'BACKEND_UNAVAILABLE',
  SERVER_ERROR: 'SERVER_ERROR',
  INVALID_RESPONSE: 'INVALID_RESPONSE',
  UNEXPECTED_ERROR: 'UNEXPECTED_ERROR',
});

function sanitizeBackendMessage(rawMessage) {
  if (typeof rawMessage !== 'string') return '';
  const trimmed = rawMessage.trim();
  if (!trimmed) return '';

  // Guard against leaking SQL or internal stack text if an unhandled 500 surfaces
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('sql') ||
    lower.includes('select ') ||
    lower.includes('insert ') ||
    lower.includes('er_') ||
    lower.includes('stack') ||
    lower.includes('econnrefused') ||
    lower.includes('jwt')
  ) {
    return '';
  }

  return trimmed;
}

export function classifyApiError(error, context = 'general') {
  if (error?.isClassifiedApiError) {
    return error;
  }

  if (error?.code === 'ECONNABORTED' || String(error?.message || '').toLowerCase().includes('timeout')) {
    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.TIMEOUT_ERROR,
      status: null,
      message: 'The request timed out. Please check your connection and try again.',
    };
  }

  if (!error?.response) {
    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.NETWORK_ERROR,
      status: null,
      message:
        'Unable to reach the ProConstruct server. Check your internet connection or API configuration.',
    };
  }

  const status = error.response.status;
  const serverMsg = sanitizeBackendMessage(
    error.response.data?.error || error.response.data?.message
  );

  if (status === 400) {
    if (context === 'login') {
      return {
        isClassifiedApiError: true,
        type: API_ERROR_TYPES.AUTH_ERROR,
        status,
        message: serverMsg || 'Please provide valid email and password credentials.',
      };
    }

    const rawDetails = Array.isArray(error.response.data?.errors)
      ? error.response.data.errors
          .map((item) => sanitizeBackendMessage(item))
          .filter(Boolean)
      : [];

    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.VALIDATION_ERROR,
      status,
      message:
        serverMsg ||
        rawDetails[0] ||
        'Please check the submitted fields and correct any validation errors.',
      details: rawDetails,
    };
  }

  if (status === 401) {
    if (context === 'login') {
      return {
        isClassifiedApiError: true,
        type: API_ERROR_TYPES.AUTH_ERROR,
        status,
        message: serverMsg || 'Invalid email or password. Please check your credentials.',
      };
    }

    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.INVALID_SESSION,
      status,
      message: 'Your session has expired or is invalid. Please sign in again.',
    };
  }

  if (status === 403) {
    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.FORBIDDEN,
      status,
      message: serverMsg || 'You do not have permission to access this resource.',
    };
  }

  if (status === 404) {
    if (context === 'session') {
      return {
        isClassifiedApiError: true,
        type: API_ERROR_TYPES.INVALID_SESSION,
        status,
        message: 'Your account session is no longer active. Please sign in again.',
      };
    }

    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.NOT_FOUND,
      status,
      message: serverMsg || 'The requested record was not found.',
    };
  }

  if (status === 409) {
    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.CONFLICT,
      status,
      message:
        serverMsg ||
        'A conflicting record already exists (for example, duplicate project code).',
    };
  }

  if (status === 429) {
    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.RATE_LIMITED,
      status,
      message:
        serverMsg ||
        'Too many authentication attempts. Please wait a few minutes and try again.',
    };
  }

  if (status === 502 || status === 503 || status === 504) {
    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.BACKEND_UNAVAILABLE,
      status,
      message:
        'The ProConstruct backend service is temporarily unavailable. Please try again shortly.',
    };
  }

  if (status >= 500) {
    return {
      isClassifiedApiError: true,
      type: API_ERROR_TYPES.SERVER_ERROR,
      status,
      message:
        'An unexpected server error occurred. Please try again in a moment.',
    };
  }

  return {
    isClassifiedApiError: true,
    type: API_ERROR_TYPES.UNEXPECTED_ERROR,
    status,
    message: serverMsg || 'Request could not be completed. Please try again.',
  };
}
