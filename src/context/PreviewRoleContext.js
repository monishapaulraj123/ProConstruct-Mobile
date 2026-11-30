import React, { createContext, useContext, useState } from 'react';
import { PREVIEW_PROFILES } from '../data/mockPreviewProfiles';

/**
 * STAGE 1 DEVELOPMENT-ONLY ROLE PREVIEW CONTEXT
 *
 * Allows visual inspection of the four role-based UI layouts (Admin, Supervisor,
 * Worker, Client) without backend authentication, JWT tokens, or real sessions.
 *
 * Stage 2 Removal: Replace with real AuthContext driven by /api/auth/login and /api/auth/me.
 */

const PreviewRoleContext = createContext(null);

export function PreviewRoleProvider({ children }) {
  const [previewRole, setPreviewRole] = useState(null);

  const activeProfile = previewRole ? PREVIEW_PROFILES[previewRole] : null;

  const enterPreviewRole = (roleKey) => {
    if (PREVIEW_PROFILES[roleKey]) {
      setPreviewRole(roleKey);
    }
  };

  const exitPreview = () => {
    setPreviewRole(null);
  };

  return (
    <PreviewRoleContext.Provider
      value={{
        isPreviewMode: Boolean(previewRole),
        previewRole,
        activeProfile,
        enterPreviewRole,
        exitPreview,
      }}
    >
      {children}
    </PreviewRoleContext.Provider>
  );
}

export function usePreviewRole() {
  const ctx = useContext(PreviewRoleContext);
  if (!ctx) {
    throw new Error('usePreviewRole must be used inside PreviewRoleProvider');
  }
  return ctx;
}
