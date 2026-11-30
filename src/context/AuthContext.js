import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { registerUnauthorizedHandler } from '../services/api';
import { API_ERROR_TYPES } from '../services/apiError';
import { authService } from '../services/authService';
import { getToken, removeToken } from '../storage/secureTokenStorage';
import { normalizeRole } from '../utils/roleUtils';

/**
 * ProConstruct Centralized Authentication Context
 *
 * Manages:
 * - Backend login (`POST /api/auth/login`)
 * - Startup session restoration (`GET /api/auth/me`)
 * - Secure JWT lifecycle via Expo SecureStore
 * - Role normalization from backend user response
 * - Client-side logout and centralized 401 session invalidation
 */

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [sessionMessage, setSessionMessage] = useState('');

  const loginInFlightRef = useRef(false);
  const logoutInFlightRef = useRef(false);

  const normalizedRole = normalizeRole(user?.role);
  const isAuthenticated = Boolean(user);
  const isRoleSupported = Boolean(normalizedRole);

  const logout = useCallback(async (reasonMessage = '') => {
    if (logoutInFlightRef.current) return;
    logoutInFlightRef.current = true;

    try {
      await authService.logout();
      setUser(null);
      setSessionMessage(
        typeof reasonMessage === 'string' ? reasonMessage : ''
      );
    } finally {
      logoutInFlightRef.current = false;
    }
  }, []);

  const performSessionCheck = useCallback(async (shouldContinue = () => true) => {
    try {
      const token = await getToken();
      if (!shouldContinue()) return;

      if (!token) {
        setUser(null);
        return;
      }

      const currentUser = await authService.getCurrentUser({
        skipUnauthorizedHandler: true,
      });

      if (!shouldContinue()) return;
      setUser(currentUser);
      setSessionMessage('');
    } catch (error) {
      if (!shouldContinue()) return;
      setUser(null);

      if (
        error?.type === API_ERROR_TYPES.INVALID_SESSION ||
        error?.type === API_ERROR_TYPES.AUTH_ERROR ||
        error?.type === API_ERROR_TYPES.INVALID_RESPONSE
      ) {
        await removeToken();
        if (!shouldContinue()) return;
        setSessionMessage('Your session has expired. Please sign in again.');
      } else {
        setSessionMessage(
          error?.message ||
            'Unable to verify your saved session. Please sign in or retry.'
        );
      }
    } finally {
      if (shouldContinue()) {
        setIsInitializing(false);
      }
    }
  }, []);

  const restoreSession = useCallback(async () => {
    setIsInitializing(true);
    await performSessionCheck();
  }, [performSessionCheck]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      performSessionCheck(() => active);
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [performSessionCheck]);

  useEffect(() => {
    const unsubscribe = registerUnauthorizedHandler(async (reason) => {
      await logout(reason || 'Your session has expired. Please sign in again.');
    });
    return unsubscribe;
  }, [logout]);

  const login = useCallback(async (email, password) => {
    if (loginInFlightRef.current) {
      return {
        success: false,
        error: {
          type: 'DUPLICATE_REQUEST',
          message: 'Sign in is already in progress.',
        },
      };
    }

    loginInFlightRef.current = true;
    setIsAuthenticating(true);
    setSessionMessage('');

    try {
      const result = await authService.login(email, password);
      setUser(result.user);
      return {
        success: true,
        user: result.user,
      };
    } catch (error) {
      setUser(null);
      return {
        success: false,
        error,
      };
    } finally {
      loginInFlightRef.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage('');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role: normalizedRole,
        rawRole: user?.role || null,
        isAuthenticated,
        isRoleSupported,
        isInitializing,
        isAuthenticating,
        sessionMessage,
        login,
        logout,
        restoreSession,
        clearSessionMessage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
