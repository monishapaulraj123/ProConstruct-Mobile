import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  StatusBadge,
  ProgressIndicator,
  SectionHeader,
  EmptyState,
} from '../../components';
import { projectService, API_ERROR_TYPES } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_ROLES } from '../../utils/roleUtils';
import { formatCurrencyINR, formatDate } from '../../utils/formatters';

export default function ProjectDetailScreen({ route, navigation }) {
  const { role } = useAuth();
  const isAdmin = role === SUPPORTED_ROLES.ADMIN;
  const projectId = route?.params?.projectId;

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorState, setErrorState] = useState({ message: '', notFound: false });
  const [imageFailed, setImageFailed] = useState(false);

  const loadProject = useCallback(
    async ({ isRefresh = false, shouldCommit = () => true } = {}) => {
      if (!isAdmin) {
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
          });
        }
        return;
      }

      if (isRefresh && shouldCommit()) {
        setRefreshing(true);
      }

      try {
        const record = await projectService.getProjectById(projectId);
        if (!shouldCommit()) return;
        setProject(record);
        setImageFailed(false);
        setErrorState({ message: '', notFound: false });
      } catch (error) {
        if (!shouldCommit()) return;
        const isNotFound = error?.type === API_ERROR_TYPES.NOT_FOUND;
        setErrorState({
          message:
            error?.message || 'Unable to load project details from server.',
          notFound: isNotFound,
        });
      } finally {
        if (shouldCommit()) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [isAdmin, projectId]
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

  if (!isAdmin) {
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
          description="Global project detail records are restricted to Admin accounts until role-scoped project endpoints are enforced on the backend."
          actionLabel="Go Back"
          onActionPress={() => navigation.goBack()}
        />
      </ScreenContainer>
    );
  }

  const handleRetry = () => {
    setLoading(true);
    setErrorState({ message: '', notFound: false });
    loadProject();
  };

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

          {/* Specifications, Schedule & Budget */}
          <View style={styles.section}>
            <SectionHeader title="Project Specifications & Schedule" />
            <View style={styles.infoCard}>
              <View style={styles.kvRow}>
                <Text style={styles.kLabel}>Construction Type</Text>
                <Text style={styles.kVal}>
                  {project.constructionType || '—'}
                </Text>
              </View>
              <View style={styles.kvRow}>
                <Text style={styles.kLabel}>Current Stage</Text>
                <Text style={styles.kVal}>{project.currentStage || '—'}</Text>
              </View>
              <View style={styles.kvRow}>
                <Text style={styles.kLabel}>Total Area</Text>
                <Text style={styles.kVal}>
                  {project.totalArea !== null && project.totalArea !== undefined
                    ? `${project.totalArea}${project.unit ? ` ${project.unit}` : ''}`
                    : '—'}
                </Text>
              </View>
              <View style={styles.kvRow}>
                <Text style={styles.kLabel}>Estimated Budget</Text>
                <Text style={styles.kVal}>
                  {formatCurrencyINR(project.estimatedBudget)}
                </Text>
              </View>
              <View style={styles.kvRow}>
                <Text style={styles.kLabel}>Start Date</Text>
                <Text style={styles.kVal}>{formatDate(project.startDate)}</Text>
              </View>
              <View style={[styles.kvRow, styles.kvLast]}>
                <Text style={styles.kLabel}>Expected Completion</Text>
                <Text style={styles.kVal}>
                  {formatDate(project.expectedCompletion)}
                </Text>
              </View>
            </View>
          </View>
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
});
