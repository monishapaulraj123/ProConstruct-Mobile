import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';
import {
  ScreenContainer,
  WelcomeHeader,
  DashboardStatCard,
  SectionHeader,
  ProjectCard,
  QuickActionButton,
  EmptyState,
  SecondaryButton,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel, SUPPORTED_ROLES } from '../../utils/roleUtils';
import { projectService } from '../../services';

export default function SupervisorDashboardScreen({ navigation }) {
  const { user, role } = useAuth();
  const isSupervisor = role === SUPPORTED_ROLES.SUPERVISOR;

  const [assignedProjects, setAssignedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const inFlightRef = useRef(false);
  const didMountFocusRef = useRef(false);

  const loadAssignedProjects = useCallback(
    async ({ isRefresh = false, shouldCommit = () => true } = {}) => {
      if (!isSupervisor) {
        if (shouldCommit()) {
          setAssignedProjects([]);
          setLoading(false);
          setRefreshing(false);
        }
        return;
      }

      if (inFlightRef.current) return;
      inFlightRef.current = true;

      if (isRefresh && shouldCommit()) {
        setRefreshing(true);
      }

      try {
        const items = await projectService.getSupervisorProjects();
        if (!shouldCommit()) return;
        setAssignedProjects(items);
        setErrorMessage('');
      } catch (error) {
        if (!shouldCommit()) return;
        setErrorMessage(
          error?.message || 'Unable to load your assigned projects.'
        );
      } finally {
        inFlightRef.current = false;
        if (shouldCommit()) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [isSupervisor]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      loadAssignedProjects({ shouldCommit: () => active });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadAssignedProjects]);

  useFocusEffect(
    useCallback(() => {
      if (!didMountFocusRef.current) {
        didMountFocusRef.current = true;
        return undefined;
      }
      let active = true;
      loadAssignedProjects({ shouldCommit: () => active });
      return () => {
        active = false;
      };
    }, [loadAssignedProjects])
  );

  const handleRetry = () => {
    setLoading(true);
    setErrorMessage('');
    loadAssignedProjects();
  };

  const handleRefresh = () => {
    loadAssignedProjects({ isRefresh: true });
  };

  const activeCount = assignedProjects.filter(
    (p) => String(p.status || '').toLowerCase() !== 'completed'
  ).length;

  const avgProgress =
    assignedProjects.length > 0
      ? Math.round(
          assignedProjects.reduce((acc, p) => acc + (Number(p.progress) || 0), 0) /
            assignedProjects.length
        )
      : null;

  const previewProjects = assignedProjects.slice(0, 3);

  return (
    <ScreenContainer
      loading={loading && assignedProjects.length === 0 && !errorMessage}
      loadingText="Loading Supervisor workspace..."
      error={assignedProjects.length === 0 && errorMessage ? errorMessage : ''}
      onRetry={handleRetry}
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      <WelcomeHeader
        greeting="Site Operations,"
        userName={user?.name || 'Site Supervisor'}
        roleLabel={getRoleDisplayLabel(role)}
        contextSubtitle={
          user?.assigned_site_name || user?.email || 'Site Supervisor Portal'
        }
        avatarUrl={user?.avatar}
        onNotificationPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      {assignedProjects.length > 0 && errorMessage ? (
        <View style={styles.refreshErrorBanner}>
          <Ionicons name="alert-circle" size={18} color={colors.error} />
          <Text style={styles.refreshErrorText}>{errorMessage}</Text>
          <TouchableOpacity onPress={handleRefresh} hitSlop={6}>
            <Text style={styles.refreshRetryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Assigned Projects KPI Summary */}
      <View style={styles.section}>
        <SectionHeader
          title="My Site Workspace"
          subtitle="Live assigned project summary"
          actionLabel="Refresh"
          onActionPress={handleRefresh}
        />

        <View style={styles.gridRow}>
          <DashboardStatCard
            label="Assigned Projects"
            value={String(assignedProjects.length)}
            subtitle={`${activeCount} Active`}
            iconName="business-outline"
            tone="primary"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Projects')}
          />
          <DashboardStatCard
            label="Avg. Progress"
            value={avgProgress !== null ? `${avgProgress}%` : '—'}
            subtitle="Across Assigned"
            iconName="trending-up-outline"
            tone="gold"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Projects')}
          />
        </View>
      </View>

      {/* Assigned Projects Preview */}
      <View style={styles.section}>
        <SectionHeader
          title="Assigned Projects"
          subtitle="Tap a project to view details or update site progress"
          actionLabel="View All"
          onActionPress={() => navigation.navigate('Projects')}
        />

        {previewProjects.length === 0 ? (
          <EmptyState
            iconName="business-outline"
            title="No Assigned Projects"
            description="No construction projects are currently assigned to your Supervisor account."
            actionLabel="Refresh"
            onActionPress={handleRefresh}
          />
        ) : (
          <View style={styles.stackGap}>
            {previewProjects.map((project) => (
              <ProjectCard
                key={String(project.id ?? project.code)}
                project={project}
                hideFinancials
                onPress={() =>
                  navigation.navigate('ProjectDetail', {
                    projectId: project.id,
                  })
                }
              />
            ))}
            {assignedProjects.length > 3 ? (
              <SecondaryButton
                title={`View All ${assignedProjects.length} Assigned Projects`}
                iconName="arrow-forward-outline"
                onPress={() => navigation.navigate('Projects')}
              />
            ) : null}
          </View>
        )}
      </View>

      {/* Supervisor Navigation Shortcuts */}
      <View style={styles.section}>
        <SectionHeader title="Supervisor Modules" />
        <View style={styles.stackGap}>
          <QuickActionButton
            title="Assigned Projects & Progress"
            subtitle="Inspect site specs and update completion progress"
            iconName="business-outline"
            onPress={() => navigation.navigate('Projects')}
          />
          <QuickActionButton
            title="Site Attendance"
            subtitle="Stage 8+ crew check-ins and attendance review"
            iconName="calendar-outline"
            tone="gold"
            onPress={() => navigation.navigate('Attendance')}
          />
          <QuickActionButton
            title="Site Materials"
            subtitle="Stage 8+ site requisitions and stock"
            iconName="cube-outline"
            onPress={() => navigation.navigate('Materials')}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.lg,
  },
  refreshErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: colors.errorBright,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  refreshErrorText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    color: colors.error,
    fontWeight: typography.weights.medium,
  },
  refreshRetryText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    textDecorationLine: 'underline',
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  gridItem: {
    flex: 1,
  },
  stackGap: {
    gap: spacing.sm,
  },
});
