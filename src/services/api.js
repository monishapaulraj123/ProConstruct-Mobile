import { create as createAxios } from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS } from '../config/apiConfig';
import { getToken, removeToken } from '../storage/secureTokenStorage';

/**
 * ProConstruct Centralized Axios Instance
 *
 * - Single shared client configured from `src/config/apiConfig.js`.
 * - Request interceptor attaches Bearer JWT from SecureStore when available.
 * - Response interceptor centralizes 401 session invalidation without
 *   triggering duplicate logouts or logging out on 403 / network errors.
 */

let unauthorizedHandler = null;
let isHandlingUnauthorized = false;

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

const api = createAxios({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    if (config?.skipAuth) {
      return config;
    }

    const token = await getToken();
    if (typeof token === 'string' && token.trim().length > 0) {
      config.headers = config.headers || {};
      if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token.trim()}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const config = error?.config || {};

    if (
      status === 401 &&
      !config.skipAuth &&
      !config.skipUnauthorizedHandler &&
      !isHandlingUnauthorized
    ) {
      isHandlingUnauthorized = true;
      try {
        await removeToken();
        if (unauthorizedHandler) {
          await unauthorizedHandler('Your session has expired. Please sign in again.');
        }
      } finally {
        isHandlingUnauthorized = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
