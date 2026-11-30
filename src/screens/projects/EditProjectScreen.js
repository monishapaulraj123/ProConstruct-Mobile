import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import {
  ScreenContainer,
  AppHeader,
  EmptyState,
  ProjectForm,
  ProjectSuccessModal,
} from '../../components';
import { projectService, API_ERROR_TYPES } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_ROLES } from '../../utils/roleUtils';
import { buildProjectPayload } from '../../utils/projectFormValidators';
import {
  mapProjectToFormValues,
  useProjectFormState,
} from '../../hooks/useProjectFormState';
import { colors, spacing, typography } from '../../theme';

export default function EditProjectScreen({ route, navigation }) {
  const { role } = useAuth();
  const isAdmin = role === SUPPORTED_ROLES.ADMIN;
  const projectId = route?.params?.projectId;
  const initialProject = route?.params?.initialProject || null;

  const [loadingProject, setLoadingProject] = useState(true);
  const [loadError, setLoadError] = useState({ message: '', notFound: false });
  const [loadedProject, setLoadedProject] = useState(initialProject);
  const [updatedProject, setUpdatedProject] = useState(null);

  const {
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
  } = useProjectFormState({
    mode: 'edit',
    isAdmin,
    initialValues: initialProject
      ? mapProjectToFormValues(initialProject)
      : null,
  });

  const fetchLatestProject = useCallback(
    async ({ shouldCommit = () => true } = {}) => {
      if (!isAdmin) {
        if (shouldCommit()) setLoadingProject(false);
        return;
      }

      if (
        projectId === null ||
        projectId === undefined ||
        String(projectId).trim() === ''
      ) {
        if (shouldCommit()) {
          setLoadingProject(false);
          setLoadError({
            message: 'No project identifier was provided.',
            notFound: true,
          });
        }
        return;
      }

      try {
        const record = await projectService.getProjectById(projectId);
        if (!shouldCommit()) return;
        setLoadedProject(record);
        resetValues(mapProjectToFormValues(record));
        setLoadError({ message: '', notFound: false });
      } catch (error) {
        if (!shouldCommit()) return;
        setLoadError({
          message:
            error?.message || 'Unable to load project details for editing.',
          notFound: error?.type === API_ERROR_TYPES.NOT_FOUND,
        });
      } finally {
        if (shouldCommit()) {
          setLoadingProject(false);
        }
      }
    },
    [isAdmin, projectId, resetValues]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      fetchLatestProject({ shouldCommit: () => active });
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchLatestProject]);

  if (!isAdmin) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Edit Project"
            subtitle="Access Restricted"
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <EmptyState
          iconName="lock-closed-outline"
          title="Admin Access Required"
          description="Only Admin accounts can edit construction projects."
          actionLabel="Go Back"
          onActionPress={() => navigation.goBack()}
        />
      </ScreenContainer>
    );
  }

  const handleRetryLoad = () => {
    setLoadingProject(true);
    setLoadError({ message: '', notFound: false });
    fetchLatestProject();
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const payload = buildProjectPayload(values, { mode: 'edit' });
    const result = await runSubmit(() =>
      projectService.updateProject(projectId, payload)
    );
    if (result.ok) {
      setUpdatedProject(result.data);
    }
  };

  if (loadingProject && !loadedProject) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Edit Project"
            subtitle="Loading project details..."
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading project record...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (loadError.message && !loadedProject) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Edit Project"
            subtitle={loadError.notFound ? 'Not Found' : 'Error'}
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <EmptyState
          iconName={loadError.notFound ? 'search-outline' : 'cloud-offline-outline'}
          title={loadError.notFound ? 'Project Not Found' : 'Unable to Load Project'}
          description={loadError.message}
          actionLabel={loadError.notFound ? 'Go Back' : 'Retry'}
          onActionPress={
            loadError.notFound ? () => navigation.goBack() : handleRetryLoad
          }
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      scrollable={false}
      withPadding={false}
      header={
        <AppHeader
          title="Edit Project"
          subtitle={loadedProject?.code || 'Update project details'}
          showBack
          onBackPress={() => navigation.goBack()}
        />
      }
    >
      <ProjectForm
        mode="edit"
        values={values}
        errors={errors}
        onChangeField={setField}
        onSelectMasterOption={selectMasterOption}
        masterData={masterData}
        masterLoading={masterLoading}
        onRetryMasterData={loadMasterData}
        submitError={submitError}
        submitErrorDetails={submitErrorDetails}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigation.goBack()}
      />

      <ProjectSuccessModal
        visible={Boolean(updatedProject)}
        title="Project Updated"
        message={
          updatedProject
            ? `Changes to ${updatedProject.name} (${updatedProject.code}) have been saved.`
            : ''
        }
        primaryLabel="Done"
        onPrimaryPress={() => {
          setUpdatedProject(null);
          navigation.goBack();
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.md,
  },
  loadingText: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
});
