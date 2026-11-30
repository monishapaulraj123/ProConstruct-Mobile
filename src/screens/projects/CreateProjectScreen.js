import React, { useState } from 'react';
import {
  ScreenContainer,
  AppHeader,
  EmptyState,
  ProjectForm,
  ProjectSuccessModal,
} from '../../components';
import { projectService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_ROLES } from '../../utils/roleUtils';
import { buildProjectPayload } from '../../utils/projectFormValidators';
import { useProjectFormState } from '../../hooks/useProjectFormState';

export default function CreateProjectScreen({ navigation }) {
  const { role } = useAuth();
  const isAdmin = role === SUPPORTED_ROLES.ADMIN;

  const [createdProject, setCreatedProject] = useState(null);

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
    validate,
    runSubmit,
  } = useProjectFormState({
    mode: 'create',
    isAdmin,
  });

  if (!isAdmin) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="New Project"
            subtitle="Access Restricted"
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <EmptyState
          iconName="lock-closed-outline"
          title="Admin Access Required"
          description="Only Admin accounts can create new construction projects."
          actionLabel="Go Back"
          onActionPress={() => navigation.goBack()}
        />
      </ScreenContainer>
    );
  }

  const handleSubmit = async () => {
    if (!validate()) return;
    const payload = buildProjectPayload(values, { mode: 'create' });
    const result = await runSubmit(() => projectService.createProject(payload));
    if (result.ok) {
      setCreatedProject(result.data);
    }
  };

  return (
    <ScreenContainer
      scrollable={false}
      withPadding={false}
      header={
        <AppHeader
          title="Create Project"
          subtitle="Add new construction project"
          showBack
          onBackPress={() => navigation.goBack()}
        />
      }
    >
      <ProjectForm
        mode="create"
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
        visible={Boolean(createdProject)}
        title="Project Created"
        message={
          createdProject
            ? `${createdProject.name} (${createdProject.code}) has been created and saved.`
            : ''
        }
        primaryLabel="View Project Details"
        onPrimaryPress={() => {
          const id = createdProject?.id;
          setCreatedProject(null);
          if (id) {
            navigation.replace('ProjectDetail', { projectId: id });
          } else {
            navigation.goBack();
          }
        }}
        secondaryLabel="Back to Projects"
        onSecondaryPress={() => {
          setCreatedProject(null);
          navigation.goBack();
        }}
      />
    </ScreenContainer>
  );
}
