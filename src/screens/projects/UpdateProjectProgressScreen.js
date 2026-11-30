import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ScreenContainer,
  AppHeader,
  CustomTextInput,
  PrimaryButton,
  SecondaryButton,
  ProgressIndicator,
  StatusBadge,
  ProjectDropdown,
  ProjectFormSection,
  ProjectSuccessModal,
  EmptyState,
} from '../../components';
import {
  projectService,
  masterDataService,
  API_ERROR_TYPES,
} from '../../services';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_ROLES } from '../../utils/roleUtils';
import {
  validateSupervisorProgressForm,
  buildSupervisorProgressPayload,
} from '../../utils/projectFormValidators';
import { colors, radius, shadows, spacing, typography } from '../../theme';

const PROGRESS_PRESETS = [0, 25, 50, 75, 100];

function clampPercent(num) {
  return Math.max(0, Math.min(100, Math.round(num)));
}

export default function UpdateProjectProgressScreen({ route, navigation }) {
  const { role } = useAuth();
  const isSupervisor = role === SUPPORTED_ROLES.SUPERVISOR;
  const projectId = route?.params?.projectId;
  const initialProject = route?.params?.initialProject || null;

  const [project, setProject] = useState(initialProject);
  const [loadingProject, setLoadingProject] = useState(true);
  const [loadError, setLoadError] = useState({
    message: '',
    notFound: false,
    forbidden: false,
  });

  const [stages, setStages] = useState([]);
  const [stagesLoading, setStagesLoading] = useState(true);
  const [stagesError, setStagesError] = useState('');

  const [progressInput, setProgressInput] = useState(() =>
    initialProject?.progress !== null && initialProject?.progress !== undefined
      ? String(initialProject.progress)
      : '0'
  );
  const [stageId, setStageId] = useState(() => initialProject?.stageId ?? null);
  const [stageName, setStageName] = useState(
    () => initialProject?.currentStage || ''
  );

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [updatedProject, setUpdatedProject] = useState(null);
  const [trackWidth, setTrackWidth] = useState(0);

  const isMountedRef = useRef(true);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadStages = useCallback(async () => {
    if (!isSupervisor) return;
    setStagesLoading(true);
    setStagesError('');
    try {
      const stageOptions = await masterDataService.getConstructionStages();
      if (!isMountedRef.current) return;
      setStages(stageOptions);
    } catch (error) {
      if (!isMountedRef.current) return;
      setStagesError(
        error?.message || 'Unable to load construction stages from server.'
      );
    } finally {
      if (isMountedRef.current) {
        setStagesLoading(false);
      }
    }
  }, [isSupervisor]);

  const loadAssignedProject = useCallback(async () => {
    if (!isSupervisor) {
      setLoadingProject(false);
      return;
    }

    if (
      projectId === null ||
      projectId === undefined ||
      String(projectId).trim() === ''
    ) {
      setLoadingProject(false);
      setLoadError({
        message: 'No project identifier was provided.',
        notFound: true,
        forbidden: false,
      });
      return;
    }

    setLoadingProject(true);
    setLoadError({ message: '', notFound: false, forbidden: false });

    try {
      const record = await projectService.getSupervisorProjectById(projectId);
      if (!isMountedRef.current) return;
      setProject(record);
      setProgressInput(
        record.progress !== null && record.progress !== undefined
          ? String(record.progress)
          : '0'
      );
      setStageId(record.stageId ?? null);
      setStageName(record.currentStage || '');
    } catch (error) {
      if (!isMountedRef.current) return;
      setLoadError({
        message:
          error?.message || 'Unable to load assigned project details.',
        notFound: error?.type === API_ERROR_TYPES.NOT_FOUND,
        forbidden: error?.type === API_ERROR_TYPES.FORBIDDEN,
      });
    } finally {
      if (isMountedRef.current) {
        setLoadingProject(false);
      }
    }
  }, [isSupervisor, projectId]);

  useEffect(() => {
    if (!isSupervisor) return undefined;
    const timer = setTimeout(() => {
      loadAssignedProject();
      loadStages();
    }, 0);
    return () => clearTimeout(timer);
  }, [isSupervisor, loadAssignedProject, loadStages]);

  if (!isSupervisor) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Update Site Progress"
            subtitle="Access Restricted"
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <EmptyState
          iconName="lock-closed-outline"
          title="Supervisor Access Required"
          description="Only assigned Site Supervisors can update construction site progress."
          actionLabel="Go Back"
          onActionPress={() => navigation.goBack()}
        />
      </ScreenContainer>
    );
  }

  if (loadingProject && !project) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Update Site Progress"
            subtitle="Loading project..."
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading assigned project...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (loadError.message && !project) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Update Site Progress"
            subtitle={
              loadError.forbidden
                ? 'Access Restricted'
                : loadError.notFound
                  ? 'Not Found'
                  : 'Error'
            }
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <EmptyState
          iconName={
            loadError.forbidden
              ? 'lock-closed-outline'
              : loadError.notFound
                ? 'search-outline'
                : 'cloud-offline-outline'
          }
          title={
            loadError.forbidden
              ? 'Project Not Assigned'
              : loadError.notFound
                ? 'Project Not Found'
                : 'Unable to Load Project'
          }
          description={loadError.message}
          actionLabel={
            loadError.forbidden || loadError.notFound ? 'Go Back' : 'Retry'
          }
          onActionPress={
            loadError.forbidden || loadError.notFound
              ? () => navigation.goBack()
              : loadAssignedProject
          }
        />
      </ScreenContainer>
    );
  }

  const parsedNumeric = /^\d+$/.test(progressInput.trim())
    ? clampPercent(Number(progressInput.trim()))
    : 0;

  const setProgressValue = (nextVal) => {
    const clamped = clampPercent(nextVal);
    setProgressInput(String(clamped));
    setFieldErrors((prev) => {
      if (!prev.overall_progress_percentage) return prev;
      const copy = { ...prev };
      delete copy.overall_progress_percentage;
      return copy;
    });
    setSubmitError('');
  };

  const handleProgressTextChange = (text) => {
    setProgressInput(text);
    setFieldErrors((prev) => {
      if (!prev.overall_progress_percentage) return prev;
      const copy = { ...prev };
      delete copy.overall_progress_percentage;
      return copy;
    });
    setSubmitError('');
  };

  const handleTrackPress = (event) => {
    if (submitting || trackWidth <= 0) return;
    const x = event?.nativeEvent?.locationX ?? 0;
    const pct = clampPercent((x / trackWidth) * 100);
    setProgressValue(pct);
  };

  const handleSelectStage = (option) => {
    setStageId(option ? option.id : null);
    setStageName(option ? option.label : '');
    setFieldErrors((prev) => {
      if (!prev.construction_stage_id) return prev;
      const copy = { ...prev };
      delete copy.construction_stage_id;
      return copy;
    });
    setSubmitError('');
  };

  const handleSubmit = async () => {
    if (isSubmittingRef.current || submitting) return;

    const validation = validateSupervisorProgressForm({
      overall_progress_percentage: progressInput,
      construction_stage_id: stageId,
    });

    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      const firstErr = Object.values(validation.errors)[0];
      setSubmitError(firstErr || 'Please fix the highlighted fields.');
      return;
    }

    const payload = buildSupervisorProgressPayload({
      overall_progress_percentage: progressInput,
      construction_stage_id: stageId,
    });

    isSubmittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    try {
      const saved = await projectService.updateSupervisorProjectProgress(
        projectId,
        payload
      );
      if (isMountedRef.current) {
        setProject(saved);
        setUpdatedProject(saved);
      }
    } catch (error) {
      if (isMountedRef.current) {
        setSubmitError(
          error?.message || 'Unable to update site progress. Please try again.'
        );
      }
    } finally {
      isSubmittingRef.current = false;
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  return (
    <ScreenContainer
      scrollable={false}
      withPadding={false}
      header={
        <AppHeader
          title="Update Site Progress"
          subtitle={project?.code || 'Assigned Project'}
          showBack
          onBackPress={() => navigation.goBack()}
        />
      }
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Assigned Project Summary Header */}
          {project ? (
            <View style={styles.summaryCard}>
              <View style={styles.summaryTopRow}>
                <View style={styles.summaryTitleCol}>
                  <Text style={styles.projectCode}>{project.code}</Text>
                  <Text style={styles.projectTitle}>{project.name}</Text>
                </View>
                {project.status ? <StatusBadge status={project.status} /> : null}
              </View>

              <View style={styles.summaryMetaRow}>
                <View style={styles.summaryMetaBox}>
                  <Text style={styles.summaryMetaLabel}>Saved Progress</Text>
                  <Text style={styles.summaryMetaValue}>
                    {project.progress !== null && project.progress !== undefined
                      ? `${project.progress}%`
                      : '—'}
                  </Text>
                </View>
                <View style={styles.summaryMetaBox}>
                  <Text style={styles.summaryMetaLabel}>Saved Stage</Text>
                  <Text style={styles.summaryMetaValue} numberOfLines={1}>
                    {project.currentStage || '—'}
                  </Text>
                </View>
              </View>
            </View>
          ) : null}

          {submitError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={20} color={colors.error} />
              <Text style={styles.errorBannerText}>{submitError}</Text>
            </View>
          ) : null}

          {/* Progress Percentage Section */}
          <ProjectFormSection
            title="Completion Progress"
            subtitle="Set overall site completion percentage between 0 and 100"
            iconName="speedometer-outline"
          >
            <View style={styles.previewBox}>
              <ProgressIndicator
                value={parsedNumeric}
                label="Updated Progress Preview"
                height={10}
              />

              <Text style={styles.tapHint}>
                Tap anywhere on the bar below or use steppers to adjust
              </Text>

              <Pressable
                onPress={handleTrackPress}
                onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
                disabled={submitting}
                accessibilityRole="adjustable"
                accessibilityLabel="Progress slider bar"
                style={styles.interactiveTrackWrap}
              >
                <View style={styles.interactiveTrack}>
                  <View
                    style={[
                      styles.interactiveFill,
                      {
                        width: `${parsedNumeric}%`,
                        backgroundColor:
                          parsedNumeric === 100
                            ? colors.success
                            : colors.primary,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.interactiveThumb,
                      {
                        left: `${parsedNumeric}%`,
                      },
                    ]}
                  />
                </View>
              </Pressable>

              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  disabled={submitting || parsedNumeric <= 0}
                  onPress={() => setProgressValue(parsedNumeric - 5)}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name="remove"
                    size={16}
                    color={colors.primaryDark}
                  />
                  <Text style={styles.stepBtnText}>5%</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.stepBtn}
                  disabled={submitting || parsedNumeric <= 0}
                  onPress={() => setProgressValue(parsedNumeric - 1)}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name="remove"
                    size={16}
                    color={colors.primaryDark}
                  />
                  <Text style={styles.stepBtnText}>1%</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.stepBtn}
                  disabled={submitting || parsedNumeric >= 100}
                  onPress={() => setProgressValue(parsedNumeric + 1)}
                  activeOpacity={0.75}
                >
                  <Ionicons name="add" size={16} color={colors.primaryDark} />
                  <Text style={styles.stepBtnText}>1%</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.stepBtn}
                  disabled={submitting || parsedNumeric >= 100}
                  onPress={() => setProgressValue(parsedNumeric + 5)}
                  activeOpacity={0.75}
                >
                  <Ionicons name="add" size={16} color={colors.primaryDark} />
                  <Text style={styles.stepBtnText}>5%</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.presetsRow}>
                {PROGRESS_PRESETS.map((preset) => {
                  const active = parsedNumeric === preset;
                  return (
                    <TouchableOpacity
                      key={preset}
                      disabled={submitting}
                      onPress={() => setProgressValue(preset)}
                      style={[
                        styles.presetChip,
                        active && styles.presetChipActive,
                      ]}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          active && styles.presetChipTextActive,
                        ]}
                      >
                        {preset}%
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <CustomTextInput
              label="Progress Percentage (0–100) *"
              value={progressInput}
              onChangeText={handleProgressTextChange}
              placeholder="Enter whole number 0 to 100"
              leftIconName="analytics-outline"
              keyboardType="number-pad"
              returnKeyType="done"
              editable={!submitting}
              error={fieldErrors.overall_progress_percentage}
              style={styles.noBottomMargin}
            />
          </ProjectFormSection>

          {/* Construction Stage Section */}
          <ProjectFormSection
            title="Construction Stage"
            subtitle="Select the current verified construction milestone"
            iconName="git-branch-outline"
          >
            <ProjectDropdown
              label="Current Construction Stage"
              placeholder="Select construction stage"
              value={stageId}
              selectedLabel={stageName}
              options={stages}
              loading={stagesLoading}
              error={stagesError}
              validationError={fieldErrors.construction_stage_id}
              onRetry={loadStages}
              clearable={false}
              searchable
              emptyMessage="No active construction stages found."
              leftIconName="layers-outline"
              disabled={submitting}
              onSelect={handleSelectStage}
            />

            <View style={styles.readOnlyStatusBox}>
              <View style={styles.readOnlyStatusLeft}>
                <Text style={styles.readOnlyLabel}>Project Status (Admin-Managed)</Text>
                <Text style={styles.readOnlyHelper}>
                  Status transitions are reserved for Administrators.
                </Text>
              </View>
              {project?.status ? <StatusBadge status={project.status} /> : null}
            </View>
          </ProjectFormSection>

          <View style={styles.actionsColumn}>
            <PrimaryButton
              title="Save Progress Update"
              iconName="checkmark-circle-outline"
              loading={submitting}
              disabled={submitting}
              onPress={handleSubmit}
            />
            <SecondaryButton
              title="Cancel"
              disabled={submitting}
              onPress={() => navigation.goBack()}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ProjectSuccessModal
        visible={Boolean(updatedProject)}
        title="Site Progress Updated"
        message={
          updatedProject
            ? `${updatedProject.name} is now at ${updatedProject.progress ?? 0}%${updatedProject.currentStage ? ` (${updatedProject.currentStage})` : ''}.`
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
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.card,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  summaryTitleCol: {
    flex: 1,
  },
  projectCode: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textMuted,
  },
  projectTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  summaryMetaRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  summaryMetaBox: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  summaryMetaLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  summaryMetaValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
    marginTop: 2,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.error,
    fontWeight: typography.weights.semibold,
  },
  previewBox: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.md,
    gap: spacing.sm,
  },
  tapHint: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  interactiveTrackWrap: {
    paddingVertical: 10,
  },
  interactiveTrack: {
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.neutralLight,
    justifyContent: 'center',
    position: 'relative',
  },
  interactiveFill: {
    height: 12,
    borderRadius: radius.pill,
  },
  interactiveThumb: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.secondary,
    marginLeft: -11,
    ...shadows.card,
  },
  stepperRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  stepBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  stepBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  presetChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  presetChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  presetChipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  presetChipTextActive: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  noBottomMargin: {
    marginBottom: 0,
  },
  readOnlyStatusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  readOnlyStatusLeft: {
    flex: 1,
  },
  readOnlyLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  readOnlyHelper: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  actionsColumn: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
