/**
 * ProConstruct Mobile — Centralized API Configuration
 *
 * Environments:
 * - Production:        https://construction-project-6949.onrender.com/api
 * - Android Emulator:  http://10.0.2.2:5000/api
 * - Physical Android:  http://<YOUR_PC_LAN_IP>:5000/api
 * - Web (local):       http://localhost:5000/api
 *
 * Override during development via EXPO_PUBLIC_API_BASE_URL in `.env`
 * (see `.env.example`). Never place database credentials or backend secrets here.
 */

export const PRODUCTION_API_BASE_URL =
  'https://construction-project-6949.onrender.com/api';

export const API_URL_PRESETS = {
  production: PRODUCTION_API_BASE_URL,
  androidEmulator: 'http://10.0.2.2:5000/api',
  webLocal: 'http://localhost:5000/api',
};

function normalizeBaseUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return PRODUCTION_API_BASE_URL;
  return trimmed.replace(/\/+$/, '');
}

export const API_BASE_URL = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_API_BASE_URL || PRODUCTION_API_BASE_URL
);

export const API_TIMEOUT_MS = 15000;

export function isProductionEnvironment() {
  return API_BASE_URL === PRODUCTION_API_BASE_URL;
}

export function getApiEnvironmentLabel() {
  if (isProductionEnvironment()) return 'Production';
  if (API_BASE_URL.includes('10.0.2.2')) return 'Android Emulator Local';
  if (API_BASE_URL.includes('localhost') || API_BASE_URL.includes('127.0.0.1')) {
    return 'Localhost';
  }
  return 'Custom Local / LAN';
}
