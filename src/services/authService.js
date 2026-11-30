import api from './api';
import { API_ERROR_TYPES, classifyApiError } from './apiError';
import { saveToken, removeToken } from '../storage/secureTokenStorage';

/**
 * ProConstruct Authentication Service
 *
 * Connects to Construction-PMS Express endpoints:
 * - POST /api/auth/login
 * - GET  /api/auth/me
 *
 * Never stores passwords, never generates fake tokens, never logs JWTs.
 */

function isValidUserPayload(user) {
  return Boolean(user && typeof user === 'object' && user.user_id !== undefined);
}

export const authService = {
  async login(email, password) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password ?? '');

    try {
      const response = await api.post(
        '/auth/login',
        {
          email: normalizedEmail,
          password: rawPassword,
        },
        {
          skipAuth: true,
          skipUnauthorizedHandler: true,
        }
      );

      const data = response?.data;
      const token = data?.token;
      const user = data?.user;

      if (
        data?.success !== true ||
        typeof token !== 'string' ||
        token.trim().length === 0 ||
        !isValidUserPayload(user)
      ) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_RESPONSE,
          status: response?.status ?? null,
          message: 'Received an unexpected login response from the server.',
        };
      }

      await saveToken(token);

      return {
        user,
        authenticated: true,
      };
    } catch (error) {
      throw classifyApiError(error, 'login');
    }
  },

  async getCurrentUser(options = {}) {
    const { skipUnauthorizedHandler = false } = options;

    try {
      const response = await api.get('/auth/me', {
        skipUnauthorizedHandler,
      });

      const data = response?.data;
      const user = data?.user;

      if (data?.success !== true || !isValidUserPayload(user)) {
        throw {
          isClassifiedApiError: true,
          type: API_ERROR_TYPES.INVALID_SESSION,
          status: response?.status ?? null,
          message: 'Unable to verify your active session. Please sign in again.',
        };
      }

      return user;
    } catch (error) {
      throw classifyApiError(error, 'session');
    }
  },

  async logout() {
    // Backend has no token revocation endpoint; terminate session locally.
    await removeToken();
  },
};

export default authService;
