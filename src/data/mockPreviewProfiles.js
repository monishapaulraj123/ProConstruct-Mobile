/**
 * STAGE 1 UI MOCK DATA ONLY — Development Preview Personas
 * Temporary descriptors used solely for inspecting Stage 1 mobile layouts.
 * These do NOT represent authenticated sessions or JWT payloads.
 */

export const ROLES = {
  ADMIN: 'ADMIN',
  SUPERVISOR: 'SUPERVISOR',
  WORKER: 'WORKER',
  CLIENT: 'CLIENT',
};

export const PREVIEW_PROFILES = {
  ADMIN: {
    role: 'ADMIN',
    roleLabel: 'Administrator',
    displayName: 'Vikram Menon',
    designation: 'Operations Director',
    emailPreview: 'admin@proconstruct.example',
    assignedContext: 'All Active Construction Sites (6)',
    badgeText: 'Admin View',
    description: 'Portfolio overview, project progress, workforce totals, and inventory alerts.',
    iconName: 'shield-checkmark',
  },
  SUPERVISOR: {
    role: 'SUPERVISOR',
    roleLabel: 'Site Supervisor',
    displayName: 'Arun Prakash',
    designation: 'Senior Site Supervisor',
    emailPreview: 'supervisor@proconstruct.example',
    assignedContext: 'Green Valley Villa Site (SITE-101)',
    badgeText: 'Supervisor View',
    description: 'Site progress, crew attendance, worker roster, and material requests.',
    iconName: 'construct',
  },
  WORKER: {
    role: 'WORKER',
    roleLabel: 'Field Worker',
    displayName: 'Deepak Kumar',
    designation: 'Senior Mason & Finishing',
    emailPreview: 'worker@proconstruct.example',
    assignedContext: 'Green Valley Villa Site (SITE-101)',
    badgeText: 'Worker View',
    description: 'Daily shift attendance, assigned work items, and site announcements.',
    iconName: 'hammer',
  },
  CLIENT: {
    role: 'CLIENT',
    roleLabel: 'Project Client',
    displayName: 'Ravi Shankar',
    designation: 'Property & Project Owner',
    emailPreview: 'client@proconstruct.example',
    assignedContext: 'Green Valley Luxury Villa (PRJ-2026-01)',
    badgeText: 'Client View',
    description: 'Project construction stage, progress visibility, documents, and milestones.',
    iconName: 'business',
  },
};

export const PREVIEW_ROLE_LIST = [
  PREVIEW_PROFILES.ADMIN,
  PREVIEW_PROFILES.SUPERVISOR,
  PREVIEW_PROFILES.WORKER,
  PREVIEW_PROFILES.CLIENT,
];
