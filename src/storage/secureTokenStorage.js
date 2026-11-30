import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * ProConstruct Secure JWT Token Storage
 *
 * - Native (Android / iOS): uses Expo SecureStore (encrypted Keystore / Keychain).
 * - Web (Expo Web dev): uses sessionStorage with in-memory fallback (SecureStore is native-only).
 * - Never stores passwords, never uses plain AsyncStorage, never logs tokens.
 */

const TOKEN_STORAGE_KEY = 'proconstruct_auth_jwt_token';

let webMemoryFallback = null;

function isValidTokenString(token) {
  return typeof token === 'string' && token.trim().length > 0;
}

export async function saveToken(token) {
  if (!isValidTokenString(token)) {
    throw new Error('Cannot save an empty or invalid authentication token.');
  }

  const sanitized = token.trim();

  if (Platform.OS === 'web') {
    webMemoryFallback = sanitized;
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, sanitized);
      }
    } catch {
      // Fall back to in-memory variable if web storage is restricted
    }
    return;
  }

  await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, sanitized);
}

export async function getToken() {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        const stored = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
        return isValidTokenString(stored) ? stored.trim() : null;
      }
    } catch {
      // Ignore storage read errors on restricted browsers
    }
    return isValidTokenString(webMemoryFallback) ? webMemoryFallback : null;
  }

  try {
    const stored = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
    return isValidTokenString(stored) ? stored.trim() : null;
  } catch {
    return null;
  }
}

export async function removeToken() {
  if (Platform.OS === 'web') {
    webMemoryFallback = null;
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // Ignore web storage removal errors
    }
    return;
  }

  try {
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
  } catch {
    // Ensure removal stays idempotent during logout
  }
}

export const clearToken = removeToken;
