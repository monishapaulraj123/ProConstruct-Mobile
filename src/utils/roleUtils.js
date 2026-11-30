/**
 * ProConstruct Role Normalization & Validation Utilities
 *
 * Supported roles come exclusively from the authenticated backend response.
 * Unsupported or missing roles are never silently coerced to another role.
 */

export const SUPPORTED_ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  SUPERVISOR: 'SUPERVISOR',
  WORKER: 'WORKER',
  CLIENT: 'CLIENT',
});

const SUPPORTED_ROLE_SET = new Set(Object.values(SUPPORTED_ROLES));

export function normalizeRole(rawRole) {
  if (typeof rawRole !== 'string') return null;
  const normalized = rawRole.trim().toUpperCase();
  return SUPPORTED_ROLE_SET.has(normalized) ? normalized : null;
}

export function isSupportedRole(rawRole) {
  return normalizeRole(rawRole) !== null;
}

export function getRoleDisplayLabel(rawRole) {
  const normalized = normalizeRole(rawRole);
  switch (normalized) {
    case SUPPORTED_ROLES.ADMIN:
      return 'Administrator';
    case SUPPORTED_ROLES.SUPERVISOR:
      return 'Site Supervisor';
    case SUPPORTED_ROLES.WORKER:
      return 'Field Worker';
    case SUPPORTED_ROLES.CLIENT:
      return 'Project Client';
    default:
      return 'Restricted Role';
  }
}
