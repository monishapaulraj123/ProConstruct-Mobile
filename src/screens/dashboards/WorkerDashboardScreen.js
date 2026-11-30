import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import {
  ScreenContainer,
  WelcomeHeader,
  DashboardStatCard,
  SectionHeader,
  QuickActionButton,
  StatusBadge,
  PrimaryButton,
  ProgressIndicator,
  EmptyState,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel, SUPPORTED_ROLES } from '../../utils/roleUtils';
import { attendanceService, projectService } from '../../services';
import { formatDate, formatTime } from '../../utils/formatters';

function getTodayStatusInfo(todayRecord, assignedSite) {
  if (todayRecord) {
    if (
      todayRecord.checkOutAt ||
      String(todayRecord.status || '').toLowerCase() === 'checked out'
    ) {
      return { label: 'Checked Out', tone: 'success' };
    }
    return {
      label: todayRecord.isLate ? 'Checked In (Late)' : 'Checked In',
      tone: todayRecord.isLate ? 'warning' : 'gold',
    };
  }
  if (!assignedSite) {
    return { label: 'No Site Assigned', tone: 'neutral' };
  }
  return { label: 'Not Checked In', tone: 'warning' };
}

export default function WorkerDashboardScreen({ navigation }) {
  const { user, role } = useAuth();
  const isWorker = role === SUPPORTED_ROLES.WORKER;

  const [todayData, setTodayData] = useState(null);
  const [siteData, setSiteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [actionFeedback, setActionFeedback] = useState({
    type: '',
    message: '',
  });

  const inFlightRef = useRef(false);
  const actionLockRef = useRef(false);
  const didMountFocusRef = useRef(false);

  const loadWorkspace = useCallback(
    async ({ isRefresh = false, shouldCommit = () => true } = {}) => {
      if (!isWorker) {
        if (shouldCommit()) {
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
        const [todayRes, siteRes] = await Promise.allSettled([
          attendanceService.getWorkerTodayAttendance(),
          projectService.getWorkerAssignedSites(),
        ]);

        if (!shouldCommit()) return;

        if (todayRes.status === 'fulfilled') {
          setTodayData(todayRes.value);
        }
        if (siteRes.status === 'fulfilled') {
          setSiteData(siteRes.value);
        }

        if (todayRes.status === 'rejected' && siteRes.status === 'rejected') {
          setErrorMessage(
            todayRes.reason?.message ||
              siteRes.reason?.message ||
              'Unable to load your worker workspace.'
          );
        } else if (todayRes.status === 'rejected') {
          setErrorMessage(
            todayRes.reason?.message ||
              'Unable to load today’s attendance status.'
          );
        } else {
          setErrorMessage('');
        }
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
      loadWorkspace({ shouldCommit: () => active });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadWorkspace]);

  useFocusEffect(
    useCallback(() => {
      if (!didMountFocusRef.current) {
        didMountFocusRef.current = true;
        return undefined;
      }
      let active = true;
      loadWorkspace({ shouldCommit: () => active });
      return () => {
        active = false;
      };
    }, [loadWorkspace])
  );

  if (!isWorker) {
    return (
      <ScreenContainer>
        <EmptyState
          iconName="lock-closed-outline"
          title="Worker Access Required"
          description="This workspace is restricted to authenticated Field Worker accounts."
        />
      </ScreenContainer>
    );
  }

  const handleRefresh = () => {
    setActionFeedback({ type: '', message: '' });
    loadWorkspace({ isRefresh: true });
  };

  const handleRetry = () => {
    setLoading(true);
    setErrorMessage('');
    setActionFeedback({ type: '', message: '' });
    loadWorkspace();
  };

  const handleAttendanceAction = async (type) => {
    if (actionLockRef.current || actionBusy) return;
    actionLockRef.current = true;
    setActionBusy(true);
    setActionFeedback({ type: '', message: '' });

    try {
      const res =
        type === 'checkin'
          ? await attendanceService.workerCheckIn()
          : await attendanceService.workerCheckOut();

      setActionFeedback({
        type: 'success',
        message: res.message,
      });
      await loadWorkspace({ isRefresh: true });
    } catch (error) {
      setActionFeedback({
        type: 'error',
        message:
          error?.message ||
          (type === 'checkin'
            ? 'Unable to record check-in.'
            : 'Unable to record check-out.'),
      });
    } finally {
      actionLockRef.current = false;
      setActionBusy(false);
    }
  };

  const workerProfile = todayData?.worker;
  const assignedSite = todayData?.assignedSite;
  const todayRecord = todayData?.todayRecord;
  const summary = todayData?.summary;
  const todayDate = todayData?.todayDate;
  const primaryAssignment = siteData?.assignments?.[0] || null;

  const statusInfo = getTodayStatusInfo(todayRecord, assignedSite);
  const canCheckIn = Boolean(assignedSite && !todayRecord);
  const canCheckOut = Boolean(
    todayRecord &&
      !todayRecord.checkOutAt &&
      String(todayRecord.status || '').toLowerCase() !== 'checked out'
  );

  const workerDisplayName =
    workerProfile?.name || user?.name || 'Field Worker';
  const contextSubtitle =
    assignedSite?.siteName ||
    primaryAssignment?.name ||
    user?.assigned_site_name ||
    user?.email ||
    'Field Worker Portal';

  return (
    <ScreenContainer
      loading={loading && !todayData && !siteData && !errorMessage}
      loadingText="Loading Worker workspace..."
      error={!todayData && !siteData && errorMessage ? errorMessage : ''}
      onRetry={handleRetry}
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      <WelcomeHeader
        greeting="Welcome,"
        userName={workerDisplayName}
        roleLabel={getRoleDisplayLabel(role)}
        contextSubtitle={contextSubtitle}
        avatarUrl={user?.avatar}
        onNotificationPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      {errorMessage && (todayData || siteData) ? (
        <View style={styles.inlineErrorBanner}>
          <Ionicons name="alert-circle" size={18} color={colors.error} />
          <Text style={styles.inlineErrorText}>{errorMessage}</Text>
          <TouchableOpacity onPress={handleRefresh} hitSlop={6}>
            <Text style={styles.retryLink}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {actionFeedback.message ? (
        <View
          style={[
            styles.feedbackBanner,
            actionFeedback.type === 'success'
              ? styles.feedbackSuccess
              : styles.feedbackError,
          ]}
        >
          <Ionicons
            name={
              actionFeedback.type === 'success'
                ? 'checkmark-circle'
                : 'alert-circle'
            }
            size={18}
            color={
              actionFeedback.type === 'success' ? colors.successText : colors.error
            }
          />
          <Text
            style={[
              styles.feedbackText,
              actionFeedback.type === 'success'
                ? styles.feedbackTextSuccess
                : styles.feedbackTextError,
            ]}
          >
            {actionFeedback.message}
          </Text>
        </View>
      ) : null}

      {/* Today's Shift & Attendance Card */}
      <View style={styles.section}>
        <SectionHeader
          title="Today's Attendance"
          subtitle={todayDate ? `Date: ${formatDate(todayDate)}` : 'Daily shift status'}
          actionLabel="History"
          onActionPress={() => navigation.navigate('Attendance')}
        />

        <View style={styles.card}>
          <View style={styles.cardTopRow}>
            <View style={styles.cardTopText}>
              <Text style={styles.cardEyebrow}>
                {assignedSite?.siteCode || 'SITE ATTENDANCE'}
              </Text>
              <Text style={styles.cardTitle}>
                {assignedSite?.siteName || 'No Active Site Assignment'}
              </Text>
            </View>
            <StatusBadge label={statusInfo.label} tone={statusInfo.tone} />
          </View>

          <View style={styles.timeGrid}>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Check-In</Text>
              <Text style={styles.timeValue}>
                {todayRecord?.checkInAt ? formatTime(todayRecord.checkInAt) : '—'}
              </Text>
            </View>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Check-Out</Text>
              <Text style={styles.timeValue}>
                {todayRecord?.checkOutAt
                  ? formatTime(todayRecord.checkOutAt)
                  : '—'}
              </Text>
            </View>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Hours</Text>
              <Text style={styles.timeValue}>
                {todayRecord?.hoursWorked !== null &&
                todayRecord?.hoursWorked !== undefined &&
                todayRecord?.checkOutAt
                  ? `${todayRecord.hoursWorked}h`
                  : '—'}
              </Text>
            </View>
          </View>

          {canCheckIn ? (
            <PrimaryButton
              title="Check In Now"
              iconName="log-in-outline"
              size="lg"
              loading={actionBusy}
              disabled={actionBusy}
              onPress={() => handleAttendanceAction('checkin')}
              style={styles.actionBtn}
            />
          ) : canCheckOut ? (
            <PrimaryButton
              title="Check Out Now"
              iconName="log-out-outline"
              size="lg"
              loading={actionBusy}
              disabled={actionBusy}
              onPress={() => handleAttendanceAction('checkout')}
              style={styles.actionBtn}
            />
          ) : todayRecord ? (
            <View style={styles.completedBanner}>
              <Ionicons
                name="checkmark-done-circle"
                size={18}
                color={colors.successText}
              />
              <Text style={styles.completedText}>
                Shift completed for today.
              </Text>
            </View>
          ) : (
            <View style={styles.unassignedBanner}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color={colors.textMuted}
              />
              <Text style={styles.unassignedText}>
                An active site assignment is required before you can check in.
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Attendance Summary Stats */}
      {summary ? (
        <View style={styles.section}>
          <SectionHeader title="Attendance Summary" />
          <View style={styles.gridRow}>
            <DashboardStatCard
              label="Days Recorded"
              value={String(summary.totalDays)}
              subtitle={`${summary.checkedOutDays} Completed`}
              iconName="calendar-outline"
              tone="primary"
              style={styles.gridItem}
              onPress={() => navigation.navigate('Attendance')}
            />
            <DashboardStatCard
              label="Total Hours"
              value={`${summary.totalHoursWorked}h`}
              subtitle={
                summary.lateDays > 0
                  ? `${summary.lateDays} Late Arrival${summary.lateDays === 1 ? '' : 's'}`
                  : 'On-Time Record'
              }
              iconName="time-outline"
              tone="gold"
              style={styles.gridItem}
              onPress={() => navigation.navigate('Attendance')}
            />
          </View>
        </View>
      ) : null}

      {/* Assigned Project / Site Overview */}
      <View style={styles.section}>
        <SectionHeader
          title="Assigned Project & Site"
          actionLabel={primaryAssignment ? 'Details' : undefined}
          onActionPress={
            primaryAssignment ? () => navigation.navigate('MySite') : undefined
          }
        />

        {primaryAssignment ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.navigate('MySite')}
            style={styles.card}
          >
            <View style={styles.cardTopRow}>
              <View style={styles.cardTopText}>
                {primaryAssignment.code ? (
                  <Text style={styles.cardEyebrow}>
                    {primaryAssignment.code}
                  </Text>
                ) : null}
                <Text style={styles.cardTitle}>{primaryAssignment.name}</Text>
              </View>
              {primaryAssignment.status ? (
                <StatusBadge status={primaryAssignment.status} />
              ) : null}
            </View>

            <View style={styles.metaStack}>
              {primaryAssignment.siteAddress ? (
                <View style={styles.metaRow}>
                  <Ionicons
                    name="location-outline"
                    size={15}
                    color={colors.primary}
                  />
                  <Text style={styles.metaText} numberOfLines={2}>
                    {primaryAssignment.siteAddress}
                  </Text>
                </View>
              ) : null}
              {primaryAssignment.currentStage ? (
                <View style={styles.metaRow}>
                  <Ionicons
                    name="layers-outline"
                    size={15}
                    color={colors.primaryDark}
                  />
                  <Text style={styles.metaText}>
                    Stage: {primaryAssignment.currentStage}
                  </Text>
                </View>
              ) : null}
              {primaryAssignment.supervisorName ? (
                <View style={styles.metaRow}>
                  <Ionicons
                    name="person-outline"
                    size={15}
                    color={colors.secondaryDark}
                  />
                  <Text style={styles.metaText}>
                    Supervisor: {primaryAssignment.supervisorName}
                  </Text>
                </View>
              ) : null}
            </View>

            {primaryAssignment.progress !== null &&
            primaryAssignment.progress !== undefined ? (
              <ProgressIndicator
                value={primaryAssignment.progress}
                label="Site Progress"
                style={styles.progressWrap}
              />
            ) : null}
          </TouchableOpacity>
        ) : (
          <EmptyState
            iconName="business-outline"
            title="No Assigned Project or Site"
            description="No active project or construction site assignment was found for your account."
            actionLabel="Refresh"
            onActionPress={handleRefresh}
          />
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.stackGap}>
          <QuickActionButton
            title="View Attendance & History"
            subtitle="Daily check-in/out status and shift records"
            iconName="calendar-outline"
            tone="gold"
            onPress={() => navigation.navigate('Attendance')}
          />
          <QuickActionButton
            title="View Assigned Site & Project"
            subtitle="Site location, construction stage, and supervisor"
            iconName="business-outline"
            onPress={() => navigation.navigate('MySite')}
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
  inlineErrorBanner: {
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
  inlineErrorText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    color: colors.error,
    fontWeight: typography.weights.medium,
  },
  retryLink: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    textDecorationLine: 'underline',
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.sm,
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  feedbackSuccess: {
    backgroundColor: colors.successLight,
    borderColor: colors.success,
  },
  feedbackError: {
    backgroundColor: colors.errorLight,
    borderColor: colors.errorBright,
  },
  feedbackText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  feedbackTextSuccess: {
    color: colors.successText,
  },
  feedbackTextError: {
    color: colors.error,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  cardTopText: {
    flex: 1,
  },
  cardEyebrow: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.semibold,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  timeGrid: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  timeBox: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.sm,
  },
  timeLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  timeValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  actionBtn: {
    marginTop: spacing.md,
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.md,
    backgroundColor: colors.successLight,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  completedText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.successText,
  },
  unassignedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.md,
    backgroundColor: colors.backgroundSecondary,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  unassignedText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    lineHeight: 17,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  gridItem: {
    flex: 1,
  },
  metaStack: {
    gap: 6,
    marginTop: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  progressWrap: {
    marginTop: spacing.md,
  },
  stackGap: {
    gap: spacing.sm,
  },
});
