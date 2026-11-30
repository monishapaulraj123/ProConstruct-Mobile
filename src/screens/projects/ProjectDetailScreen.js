import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  StatusBadge,
  ProgressIndicator,
  SectionHeader,
  EmptyState,
  PrimaryButton,
} from '../../components';
import { projectService, API_ERROR_TYPES } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_ROLES } from '../../utils/roleUtils';
import { formatCurrencyINR, formatDate, formatDateTime } from '../../utils/formatters';

export default function ProjectDetailScreen({ route, navigation }) {
  const { role } = useAuth();
  const isAdmin = role === SUPPORTED_ROLES.ADMIN;
  const isSupervisor = role === SUPPORTED_ROLES.SUPERVISOR;
  const canViewProject = isAdmin || isSupervisor;
  const projectId = route?.params?.projectId;

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorState, setErrorState] = useState({
    message: '',
    notFound: false,
    forbidden: false,
  });
  const [imageFailed, setImageFailed] = useState(false);
  const didMountFocusRef = useRef(false);

  const loadProject = useCallback(
    async ({ isRefresh = false, shouldCommit = () => true } = {}) => {
      if (!canViewProject) {
        if (shouldCommit()) {
          setLoading(false);
          setRefreshing(false);
        }
        return;
      }

      if (
        projectId === null ||
        projectId === undefined ||
        String(projectId).trim() === ''
      ) {
        if (shouldCommit()) {
          setProject(null);
          setLoading(false);
          setRefreshing(false);
          setErrorState({
            message: 'No project identifier was provided.',
            notFound: true,
            forbidden: false,
          });
        }
        return;
      }

      if (isRefresh && shouldCommit()) {
        setRefreshing(true);
      }

      try {
        const record = isSupervisor
          ? await projectService.getSupervisorProjectById(projectId)
          : await projectService.getProjectById(projectId);
        if (!shouldCommit()) return;
        setProject(record);
        setImageFailed(false);
        setErrorState({ message: '', notFound: false, forbidden: false });
      } catch (error) {
        if (!shouldCommit()) return;
        const isNotFound = error?.type === API_ERROR_TYPES.NOT_FOUND;
        const isForbidden = error?.type === API_ERROR_TYPES.FORBIDDEN;
        setErrorState({
          message:
            error?.message || 'Unable to load project details from server.',
          notFound: isNotFound,
          forbidden: isForbidden,
        });
      } finally {
        if (shouldCommit()) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [canViewProject, isSupervisor, projectId]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      loadProject({ shouldCommit: () => active });
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadProject]);

  useFocusEffect(
    useCallback(() => {
      if (!didMountFocusRef.current) {
        didMountFocusRef.current = true;
        return undefined;
      }
      let active = true;
      loadProject({ shouldCommit: () => active });
      return () => {
        active = false;
      };
    }, [loadProject])
  );

  if (!canViewProject) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Project Details"
            subtitle="Access Restricted"
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <EmptyState
          iconName="lock-closed-outline"
          title="Role-Specific Access Required"
          description="Project details are restricted to Admin and assigned Site Supervisor accounts."
          actionLabel="Go Back"
          onActionPress={() => navigation.goBack()}
        />
      </ScreenContainer>
    );
  }

  const handleRetry = () => {
    setLoading(true);
    setErrorState({ message: '', notFound: false, forbidden: false });
    loadProject();
  };

  if (!loading && errorState.forbidden && !project) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Project Details"
            subtitle="Access Restricted"
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <EmptyState
          iconName="lock-closed-outline"
          title="Project Not Assigned"
          description={
            errorState.message ||
            'You are not assigned to this project.'
          }
          actionLabel="Back to Projects"
          onActionPress={() => navigation.goBack()}
        />
      </ScreenContainer>
    );
  }

  if (!loading && errorState.notFound && !project) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Project Details"
            subtitle="Not Found"
            showBack
            onBackPress={() => navigation.goBack()}
          />
        }
      >
        <EmptyState
          iconName="search-outline"
          title="Project Not Found"
          description={
            errorState.message ||
            'This project could not be found on the server.'
          }
          actionLabel="Back to Projects"
          onActionPress={() => navigation.goBack()}
        />
      </ScreenContainer>
    );
  }

  const locationLine = project
    ? [project.location, project.district, project.state]
        .filter(Boolean)
        .join(', ')
    : '';

  const typeSummary = project
    ? [
        project.projectType,
        project.totalArea !== null && project.totalArea !== undefined
          ? `${project.totalArea}${project.unit ? ` ${project.unit}` : ''}`
          : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  const openEditProject = () => {
    if (!isAdmin || !project?.id) return;
    navigation.navigate('EditProject', {
      projectId: project.id,
      initialProject: project,
    });
  };

  const openUpdateProgress = () => {
    if (!isSupervisor || !project?.id) return;
    navigation.navigate('UpdateProjectProgress', {
      projectId: project.id,
      initialProject: project,
    });
  };

  const supervisorLocationDetails = project
    ? [project.district, project.state].filter(Boolean).join(', ')
    : '';

  const supervisorProgressRows = project
    ? [
        [
          'Current Progress',
          project.progress !== null && project.progress !== undefined
            ? `${project.progress}%`
            : '—',
        ],
        ['Current Stage', project.currentStage || '—'],
        ...(project.updatedAt
          ? [['Last Available Update', formatDateTime(project.updatedAt)]]
          : []),
      ]
    : [];

  const detailSections = !project
    ? []
    : isSupervisor
      ? [
          {
            title: 'Project Overview',
            rows: [
              ['Project Name', project.name || '—'],
              ['Project Code', project.code || '—'],
              ['Current Status', project.status || '—'],
              [
                'Progress Percentage',
                project.progress !== null && project.progress !== undefined
                  ? `${project.progress}%`
                  : '—',
              ],
            ],
          },
          {
            title: 'Client & Site Information',
            rows: [
              ['Client Name', project.clientName || 'Not assigned'],
              ['Site Address', project.location || '—'],
              ...(supervisorLocationDetails
                ? [['Location Details', supervisorLocationDetails]]
                : []),
            ],
          },
          {
            title: 'Construction Information',
            rows: [
              ['Construction Type', project.constructionType || '—'],
              ['Current Stage', project.currentStage || '—'],
              ['Assigned Supervisor', project.supervisorName || 'Assigned to you'],
            ],
          },
          {
            title: 'Timeline',
            rows: [
              ['Start Date', formatDate(project.startDate)],
              ['Expected Completion', formatDate(project.expectedCompletion)],
            ],
          },
          {
            title: 'Progress',
            rows: supervisorProgressRows,
          },
        ]
      : [
          {
            title: 'Overview & Status',
            rows: [
              ['Project Code', project.code || '—'],
              ['Project Name', project.name || '—'],
              ['Project Type', project.projectType || '—'],
              ['Project Status', project.status || '—'],
              [
                'Overall Progress',
                project.progress !== null && project.progress !== undefined
                  ? `${project.progress}%`
                  : '—',
              ],
              [
                'Record State',
                project.recordActive === null
                  ? '—'
                  : project.recordActive
                    ? 'Active'
                    : 'Inactive',
              ],
            ],
          },
          {
            title: 'Client & Supervision',
            rows: [
              ['Client', project.clientName || 'Not assigned'],
              ['Site Supervisor', project.supervisorName || 'Not assigned'],
            ],
          },
          {
            title: 'Construction Type & Stage',
            rows: [
              ['Construction Type', project.constructionType || '—'],
              ['Current Stage', project.currentStage || '—'],
            ],
          },
          {
            title: 'Location',
            rows: [
              ['Site Address', project.location || '—'],
              ['District', project.district || '—'],
              ['State', project.state || '—'],
            ],
          },
          {
            title: 'Budget & Area',
            rows: [
              [
                'Total Area',
                project.totalArea !== null && project.totalArea !== undefined
                  ? `${project.totalArea}${project.unit ? ` ${project.unit}` : ''}`
                  : '—',
              ],
              ['Estimated Budget', formatCurrencyINR(project.estimatedBudget)],
            ],
          },
          {
            title: 'Timeline',
            rows: [
              ['Start Date', formatDate(project.startDate)],
              ['Expected Completion', formatDate(project.expectedCompletion)],
            ],
          },
        ];

  return (
    <ScreenContainer
      loading={loading && !project}
      loadingText="Loading project details..."
      error={!project && errorState.message ? errorState.message : ''}
      onRetry={handleRetry}
      refreshing={refreshing}
      onRefresh={() => loadProject({ isRefresh: true })}
      header={
        <AppHeader
          title={project?.code || 'Project Details'}
          subtitle={project?.constructionType || 'Construction Project'}
          showBack
          onBackPress={() => navigation.goBack()}
          rightElement={
            isAdmin && project ? (
              <TouchableOpacity
                onPress={openEditProject}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Edit Project"
                style={styles.headerEditBtn}
              >
                <Ionicons name="create-outline" size={16} color={colors.primaryDark} />
                <Text style={styles.headerEditText}>Edit</Text>
              </TouchableOpacity>
            ) : isSupervisor && project ? (
              <TouchableOpacity
                onPress={openUpdateProgress}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Update Progress"
                style={styles.headerEditBtn}
              >
                <Ionicons name="trending-up-outline" size={16} color={colors.primaryDark} />
                <Text style={styles.headerEditText}>Update</Text>
              </TouchableOpacity>
            ) : null
          }
        />
      }
    >
      {project ? (
        <>
          {project.image && !imageFailed ? (
            <Image
              source={{ uri: project.image }}
              onError={() => setImageFailed(true)}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : null}

          {/* Main Project Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroTop}>
              <Text style={styles.title}>{project.name}</Text>
              {project.status ? <StatusBadge status={project.status} /> : null}
            </View>

            {typeSummary ? (
              <Text style={styles.subType}>{typeSummary}</Text>
            ) : null}

            <View style={styles.metaList}>
              <View style={styles.metaRow}>
                <Ionicons
                  name="location-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.metaText}>
                  {locationLine || 'Location not specified'}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <Ionicons
                  name="person-outline"
                  size={16}
                  color={colors.secondaryDark}
                />
                <Text style={styles.metaText}>
                  Client: {project.clientName || 'Not assigned'}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <Ionicons
                  name="construct-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.metaText}>
                  Supervisor: {project.supervisorName || 'Not assigned'}
                </Text>
              </View>
            </View>

            {project.progress !== null && project.progress !== undefined ? (
              <ProgressIndicator
                value={project.progress}
                label={
                  project.currentStage
                    ? `Current Stage: ${project.currentStage}`
                    : 'Overall Progress'
                }
                style={styles.progressBar}
              />
            ) : project.currentStage ? (
              <View style={styles.stageBanner}>
                <Text style={styles.stageBannerText}>
                  Current Stage: {project.currentStage}
                </Text>
              </View>
            ) : null}
          </View>

          {detailSections.map((section) => (
            <View key={section.title} style={styles.section}>
              <SectionHeader title={section.title} />
              <View style={styles.infoCard}>
                {section.rows.map(([label, val], idx) => (
                  <View
                    key={label}
                    style={[
                      styles.kvRow,
                      idx === section.rows.length - 1 && styles.kvLast,
                    ]}
                  >
                    <Text style={styles.kLabel}>{label}</Text>
                    <Text style={styles.kVal}>{val}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}

          {isAdmin ? (
            <View style={styles.editActionWrap}>
              <PrimaryButton
                title="Edit Project Details"
                iconName="create-outline"
                onPress={openEditProject}
              />
            </View>
          ) : isSupervisor ? (
            <View style={styles.editActionWrap}>
              <PrimaryButton
                title="Update Site Progress"
                iconName="trending-up-outline"
                onPress={openUpdateProgress}
              />
            </View>
          ) : null}
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroImage: {
    width: '100%',
    height: 185,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.sand,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  title: {
    flex: 1,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  subType: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: 4,
  },
  metaList: {
    gap: 6,
    marginTop: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  metaText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  progressBar: {
    marginTop: spacing.md,
  },
  stageBanner: {
    marginTop: spacing.md,
    backgroundColor: colors.surfaceTint,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  stageBannerText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textAccent,
  },
  section: {
    marginTop: spacing.lg,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    gap: spacing.sm,
  },
  kvLast: {
    borderBottomWidth: 0,
  },
  kLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
  kVal: {
    flex: 1,
    textAlign: 'right',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  headerEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  headerEditText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  editActionWrap: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
});
