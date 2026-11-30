import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  StatusBadge,
  ProgressIndicator,
  SectionHeader,
  EmptyState,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_ROLES } from '../../utils/roleUtils';
import { projectService } from '../../services';
import { formatDate } from '../../utils/formatters';

export default function WorkerSiteScreen({ navigation }) {
  const { role } = useAuth();
  const isWorker = role === SUPPORTED_ROLES.WORKER;

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const inFlightRef = useRef(false);
  const didMountFocusRef = useRef(false);

  const loadAssignedSites = useCallback(
    async ({ isRefresh = false, shouldCommit = () => true } = {}) => {
      if (!isWorker) {
        if (shouldCommit()) {
          setAssignments([]);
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
        const res = await projectService.getWorkerAssignedSites();
        if (!shouldCommit()) return;
        setAssignments(res.assignments || []);
        setErrorMessage('');
      } catch (error) {
        if (!shouldCommit()) return;
        setErrorMessage(
          error?.message ||
            'Unable to load your assigned site and project information.'
        );
      } finally {
        inFlightRef.current = false;
        if (shouldCommit()) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [isWorker]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      loadAssignedSites({ shouldCommit: () => active });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadAssignedSites]);

  useFocusEffect(
    useCallback(() => {
      if (!didMountFocusRef.current) {
        didMountFocusRef.current = true;
        return undefined;
      }
      let active = true;
      loadAssignedSites({ shouldCommit: () => active });
      return () => {
        active = false;
      };
    }, [loadAssignedSites])
  );

  if (!isWorker) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="My Assigned Site"
            subtitle="Access Restricted"
            onNotificationPress={() => navigation.navigate('Notifications')}
          />
        }
      >
        <EmptyState
          iconName="lock-closed-outline"
          title="Worker Access Required"
          description="Assigned site details are restricted to Field Worker accounts."
          actionLabel="Return to Home"
          onActionPress={() => navigation.navigate('Home')}
        />
      </ScreenContainer>
    );
  }

  const handleRetry = () => {
    setLoading(true);
    setErrorMessage('');
    loadAssignedSites();
  };

  return (
    <ScreenContainer
      loading={loading && assignments.length === 0 && !errorMessage}
      loadingText="Loading assigned site & project..."
      error={assignments.length === 0 && errorMessage ? errorMessage : ''}
      onRetry={handleRetry}
      refreshing={refreshing}
      onRefresh={() => loadAssignedSites({ isRefresh: true })}
      header={
        <AppHeader
          title="My Site & Project"
          subtitle={
            assignments.length === 0
              ? 'Site Assignment'
              : `${assignments.length} active assignment${assignments.length === 1 ? '' : 's'}`
          }
          onNotificationPress={() => navigation.navigate('Notifications')}
        />
      }
    >
      {assignments.length === 0 ? (
        <EmptyState
          iconName="business-outline"
          title="No Assigned Project or Site"
          description="You are not currently assigned to an active construction site or project. Please contact your Site Supervisor."
          actionLabel="Refresh"
          onActionPress={() => loadAssignedSites({ isRefresh: true })}
        />
      ) : (
        <View style={styles.listGap}>
          {assignments.map((item) => {
            const locationParts = [item.location, item.district, item.state]
              .filter(Boolean)
              .join(', ');
            const shiftWindow =
              item.workingStartTime && item.workingEndTime
                ? `${item.workingStartTime} – ${item.workingEndTime}`
                : '';

            const rows = [
              ...(item.siteName ? [['Assigned Site', item.siteName]] : []),
              ...(item.siteAddress ? [['Site Address', item.siteAddress]] : []),
              ...(locationParts && locationParts !== item.siteAddress
                ? [['Location', locationParts]]
                : []),
              ...(item.constructionType
                ? [['Construction Type', item.constructionType]]
                : []),
              ...(item.currentStage
                ? [['Current Stage', item.currentStage]]
                : []),
              ...(item.supervisorName
                ? [['Site Supervisor', item.supervisorName]]
                : []),
              ...(shiftWindow ? [['Shift Hours', shiftWindow]] : []),
              ...(item.roleInProject
                ? [['Assigned Role', item.roleInProject]]
                : []),
              ...(item.expectedCompletion
                ? [
                    [
                      'Expected Completion',
                      formatDate(item.expectedCompletion),
                    ],
                  ]
                : []),
            ];

            return (
              <View key={item.key} style={styles.assignmentBlock}>
                <View style={styles.heroCard}>
                  <View style={styles.heroTop}>
                    <View style={styles.heroTitleCol}>
                      {item.code || item.siteCode ? (
                        <Text style={styles.code}>
                          {[item.code, item.siteCode]
                            .filter(Boolean)
                            .join(' · ')}
                        </Text>
                      ) : null}
                      <Text style={styles.title}>{item.name}</Text>
                    </View>
                    {item.status ? <StatusBadge status={item.status} /> : null}
                  </View>

                  {item.siteAddress ? (
                    <View style={styles.addressRow}>
                      <Ionicons
                        name="location-outline"
                        size={16}
                        color={colors.primary}
                      />
                      <Text style={styles.addressText}>{item.siteAddress}</Text>
                    </View>
                  ) : null}

                  {item.progress !== null && item.progress !== undefined ? (
                    <ProgressIndicator
                      value={item.progress}
                      label={
                        item.currentStage
                          ? `Stage: ${item.currentStage}`
                          : 'Project Progress'
                      }
                      style={styles.progressBar}
                    />
                  ) : null}
                </View>

                {rows.length > 0 ? (
                  <View style={styles.detailsSection}>
                    <SectionHeader title="Site & Project Specifications" />
                    <View style={styles.infoCard}>
                      {rows.map(([label, val], idx) => (
                        <View
                          key={label}
                          style={[
                            styles.kvRow,
                            idx === rows.length - 1 && styles.kvLast,
                          ]}
                        >
                          <Text style={styles.kLabel}>{label}</Text>
                          <Text style={styles.kVal}>{val}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listGap: {
    gap: spacing.xl,
  },
  assignmentBlock: {
    gap: spacing.md,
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
  heroTitleCol: {
    flex: 1,
  },
  code: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textMuted,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: spacing.sm,
  },
  addressText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  progressBar: {
    marginTop: spacing.md,
  },
  detailsSection: {
    marginTop: spacing.xs,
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
