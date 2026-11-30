import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  StatusBadge,
  PrimaryButton,
  SectionHeader,
  EmptyState,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_ROLES } from '../../utils/roleUtils';
import { attendanceService } from '../../services';
import { formatDate, formatTime } from '../../utils/formatters';

const HISTORY_FILTERS = [
  { key: 'all', label: 'All', paramValue: '' },
  { key: 'present', label: 'Present', paramValue: 'Present' },
  { key: 'checked_out', label: 'Checked Out', paramValue: 'Checked Out' },
];

function getTodayStatusBadge(todayRecord, assignedSite) {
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

export default function WorkerAttendanceScreen({ navigation }) {
  const { role } = useAuth();
  const isWorker = role === SUPPORTED_ROLES.WORKER;

  const [todayState, setTodayState] = useState(null);
  const [history, setHistory] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  const [loadingToday, setLoadingToday] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [todayError, setTodayError] = useState('');
  const [historyError, setHistoryError] = useState('');

  const [submittingAction, setSubmittingAction] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const actionLockRef = useRef(false);
  const historySeqRef = useRef(0);
  const didMountFocusRef = useRef(false);

  const loadToday = useCallback(
    async ({ shouldCommit = () => true } = {}) => {
      if (!isWorker) {
        if (shouldCommit()) setLoadingToday(false);
        return;
      }

      try {
        const res = await attendanceService.getWorkerTodayAttendance();
        if (!shouldCommit()) return;
        setTodayState(res);
        setTodayError('');
      } catch (error) {
        if (!shouldCommit()) return;
        setTodayError(
          error?.message || 'Unable to load today’s attendance status.'
        );
      } finally {
        if (shouldCommit()) {
          setLoadingToday(false);
        }
      }
    },
    [isWorker]
  );

  const loadHistory = useCallback(
    async ({ filterKey = statusFilter, shouldCommit = () => true } = {}) => {
      if (!isWorker) {
        if (shouldCommit()) setLoadingHistory(false);
        return;
      }

      const seq = ++historySeqRef.current;
      const selected = HISTORY_FILTERS.find((f) => f.key === filterKey);

      try {
        const res = await attendanceService.getWorkerAttendanceHistory({
          status: selected?.paramValue || '',
        });
        if (!shouldCommit() || seq !== historySeqRef.current) return;
        setHistory(res.history || []);
        setHistoryError('');
      } catch (error) {
        if (!shouldCommit() || seq !== historySeqRef.current) return;
        setHistoryError(
          error?.message || 'Unable to load your attendance history.'
        );
      } finally {
        if (shouldCommit() && seq === historySeqRef.current) {
          setLoadingHistory(false);
        }
      }
    },
    [isWorker, statusFilter]
  );

  const loadAll = useCallback(
    async ({ isRefresh = false, shouldCommit = () => true } = {}) => {
      if (isRefresh && shouldCommit()) {
        setRefreshing(true);
      }
      await Promise.all([
        loadToday({ shouldCommit }),
        loadHistory({ filterKey: statusFilter, shouldCommit }),
      ]);
      if (shouldCommit()) {
        setRefreshing(false);
      }
    },
    [loadToday, loadHistory, statusFilter]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      loadAll({ shouldCommit: () => active });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadAll]);

  useFocusEffect(
    useCallback(() => {
      if (!didMountFocusRef.current) {
        didMountFocusRef.current = true;
        return undefined;
      }
      let active = true;
      loadAll({ shouldCommit: () => active });
      return () => {
        active = false;
      };
    }, [loadAll])
  );

  if (!isWorker) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Site Attendance"
            subtitle="Access Restricted"
            onNotificationPress={() => navigation.navigate('Notifications')}
          />
        }
      >
        <EmptyState
          iconName="lock-closed-outline"
          title="Worker Access Required"
          description="Worker attendance check-in, check-out, and personal shift logs are restricted to Field Worker accounts."
          actionLabel="Return to Home"
          onActionPress={() => navigation.navigate('Home')}
        />
      </ScreenContainer>
    );
  }

  const handleSelectFilter = (filterKey) => {
    if (filterKey === statusFilter) return;
    setStatusFilter(filterKey);
    setLoadingHistory(true);
    setHistoryError('');
    loadHistory({ filterKey });
  };

  const handleAttendanceAction = async (type) => {
    if (actionLockRef.current || submittingAction) return;
    actionLockRef.current = true;
    setSubmittingAction(true);
    setFeedback({ type: '', message: '' });

    try {
      const res =
        type === 'checkin'
          ? await attendanceService.workerCheckIn()
          : await attendanceService.workerCheckOut();

      setFeedback({
        type: 'success',
        message: res.message,
      });
      await loadAll({ isRefresh: true });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error?.message ||
          (type === 'checkin'
            ? 'Check-in request failed. Please try again.'
            : 'Check-out request failed. Please try again.'),
      });
    } finally {
      actionLockRef.current = false;
      setSubmittingAction(false);
    }
  };

  const assignedSite = todayState?.assignedSite;
  const todayRecord = todayState?.todayRecord;
  const todayDate = todayState?.todayDate;
  const badge = getTodayStatusBadge(todayRecord, assignedSite);

  const canCheckIn = Boolean(assignedSite && !todayRecord);
  const canCheckOut = Boolean(
    todayRecord &&
      !todayRecord.checkOutAt &&
      String(todayRecord.status || '').toLowerCase() !== 'checked out'
  );

  return (
    <ScreenContainer
      loading={loadingToday && !todayState && !todayError}
      loadingText="Loading site attendance..."
      error={!todayState && todayError ? todayError : ''}
      onRetry={() => {
        setLoadingToday(true);
        setTodayError('');
        loadAll();
      }}
      refreshing={refreshing}
      onRefresh={() => {
        setFeedback({ type: '', message: '' });
        loadAll({ isRefresh: true });
      }}
      header={
        <AppHeader
          title="Site Attendance"
          subtitle={todayDate ? `Shift Date: ${formatDate(todayDate)}` : 'Daily Check-In & History'}
          onNotificationPress={() => navigation.navigate('Notifications')}
        />
      }
    >
      {feedback.message ? (
        <View
          style={[
            styles.feedbackBanner,
            feedback.type === 'success'
              ? styles.feedbackSuccess
              : styles.feedbackError,
          ]}
        >
          <Ionicons
            name={
              feedback.type === 'success' ? 'checkmark-circle' : 'alert-circle'
            }
            size={19}
            color={feedback.type === 'success' ? colors.successText : colors.error}
          />
          <Text
            style={[
              styles.feedbackText,
              feedback.type === 'success'
                ? styles.feedbackTextSuccess
                : styles.feedbackTextError,
            ]}
          >
            {feedback.message}
          </Text>
        </View>
      ) : null}

      {/* Today's Shift Card */}
      <View style={styles.todayCard}>
        <View style={styles.todayTop}>
          <View style={styles.todayTitleCol}>
            <Text style={styles.siteCode}>
              {assignedSite?.siteCode || 'DAILY SHIFT'}
            </Text>
            <Text style={styles.siteTitle}>
              {assignedSite?.siteName || 'No Active Site Assigned'}
            </Text>
            {assignedSite?.workingStartTime && assignedSite?.workingEndTime ? (
              <Text style={styles.shiftHours}>
                Shift: {assignedSite.workingStartTime} –{' '}
                {assignedSite.workingEndTime}
              </Text>
            ) : null}
          </View>
          <StatusBadge label={badge.label} tone={badge.tone} />
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricCell}>
            <Text style={styles.metricLabel}>Check-In</Text>
            <Text style={styles.metricValue}>
              {todayRecord?.checkInAt ? formatTime(todayRecord.checkInAt) : '—'}
            </Text>
          </View>
          <View style={styles.metricCell}>
            <Text style={styles.metricLabel}>Check-Out</Text>
            <Text style={styles.metricValue}>
              {todayRecord?.checkOutAt
                ? formatTime(todayRecord.checkOutAt)
                : '—'}
            </Text>
          </View>
          <View style={styles.metricCell}>
            <Text style={styles.metricLabel}>Duration</Text>
            <Text style={styles.metricValue}>
              {todayRecord?.checkOutAt &&
              todayRecord?.hoursWorked !== null &&
              todayRecord?.hoursWorked !== undefined
                ? `${todayRecord.hoursWorked} hrs`
                : '—'}
            </Text>
          </View>
        </View>

        {canCheckIn ? (
          <PrimaryButton
            title="Check In for Today"
            iconName="log-in-outline"
            size="lg"
            loading={submittingAction}
            disabled={submittingAction}
            onPress={() => handleAttendanceAction('checkin')}
            style={styles.actionBtn}
          />
        ) : canCheckOut ? (
          <PrimaryButton
            title="Check Out Now"
            iconName="log-out-outline"
            size="lg"
            loading={submittingAction}
            disabled={submittingAction}
            onPress={() => handleAttendanceAction('checkout')}
            style={styles.actionBtn}
          />
        ) : todayRecord ? (
          <View style={styles.doneBanner}>
            <Ionicons
              name="checkmark-done-circle"
              size={19}
              color={colors.successText}
            />
            <Text style={styles.doneText}>
              Today’s attendance has been completed.
            </Text>
          </View>
        ) : (
          <View style={styles.warnBanner}>
            <Ionicons
              name="information-circle-outline"
              size={19}
              color={colors.warningDark}
            />
            <Text style={styles.warnText}>
              You must be assigned to an active construction site before checking in.
            </Text>
          </View>
        )}
      </View>

      {/* Attendance History Section */}
      <View style={styles.historySection}>
        <SectionHeader
          title="Attendance History"
          subtitle="Your personal site check-in records"
          actionLabel="Refresh"
          onActionPress={() => {
            setLoadingHistory(true);
            setHistoryError('');
            loadHistory({ filterKey: statusFilter });
          }}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {HISTORY_FILTERS.map((filterItem) => {
            const active = statusFilter === filterItem.key;
            return (
              <TouchableOpacity
                key={filterItem.key}
                activeOpacity={0.75}
                onPress={() => handleSelectFilter(filterItem.key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {filterItem.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loadingHistory ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.loadingText}>Loading attendance history...</Text>
          </View>
        ) : historyError ? (
          <EmptyState
            iconName="alert-circle-outline"
            title="Unable to Load History"
            description={historyError}
            actionLabel="Retry"
            onActionPress={() => {
              setLoadingHistory(true);
              setHistoryError('');
              loadHistory({ filterKey: statusFilter });
            }}
          />
        ) : history.length === 0 ? (
          <EmptyState
            iconName="calendar-outline"
            title="No Attendance Records"
            description={
              statusFilter === 'all'
                ? 'You have no recorded attendance history yet.'
                : 'No attendance records match the selected status filter.'
            }
            actionLabel={statusFilter === 'all' ? 'Refresh' : 'Show All'}
            onActionPress={() => {
              if (statusFilter !== 'all') {
                handleSelectFilter('all');
              } else {
                setLoadingHistory(true);
                loadHistory({ filterKey: 'all' });
              }
            }}
          />
        ) : (
          <View style={styles.historyList}>
            {history.map((rec, idx) => (
              <View
                key={String(rec.id ?? `${rec.date}-${idx}`)}
                style={styles.historyCard}
              >
                <View style={styles.historyTop}>
                  <View style={styles.historyDateCol}>
                    <Text style={styles.historyDate}>
                      {formatDate(rec.date)}
                    </Text>
                    {rec.siteName ? (
                      <Text style={styles.historySite} numberOfLines={1}>
                        {rec.siteName}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.badgesRow}>
                    {rec.isLate ? (
                      <StatusBadge label="Late" tone="warning" />
                    ) : null}
                    <StatusBadge status={rec.status} />
                  </View>
                </View>

                <View style={styles.historyMetrics}>
                  <View style={styles.historyCell}>
                    <Text style={styles.historyLabel}>In</Text>
                    <Text style={styles.historyVal}>
                      {rec.checkInAt ? formatTime(rec.checkInAt) : '—'}
                    </Text>
                  </View>
                  <View style={styles.historyCell}>
                    <Text style={styles.historyLabel}>Out</Text>
                    <Text style={styles.historyVal}>
                      {rec.checkOutAt ? formatTime(rec.checkOutAt) : '—'}
                    </Text>
                  </View>
                  <View style={styles.historyCell}>
                    <Text style={styles.historyLabel}>Duration</Text>
                    <Text style={styles.historyVal}>
                      {rec.checkOutAt &&
                      rec.hoursWorked !== null &&
                      rec.hoursWorked !== undefined
                        ? `${rec.hoursWorked} hrs`
                        : '—'}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.sm,
    marginBottom: spacing.md,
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
  todayCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.card,
  },
  todayTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  todayTitleCol: {
    flex: 1,
  },
  siteCode: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.semibold,
  },
  siteTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  shiftHours: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 3,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  metricCell: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.sm,
  },
  metricLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  metricValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  actionBtn: {
    marginTop: spacing.md,
  },
  doneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.md,
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  doneText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.successText,
  },
  warnBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.md,
    backgroundColor: colors.warningLight,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  warnText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    color: colors.warningDark,
    lineHeight: 17,
  },
  historySection: {
    marginTop: spacing.xl,
  },
  chipsRow: {
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  loadingBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  loadingText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
  historyList: {
    gap: spacing.sm,
  },
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.card,
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  historyDateCol: {
    flex: 1,
  },
  historyDate: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  historySite: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  historyMetrics: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  historyCell: {
    flex: 1,
  },
  historyLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  historyVal: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
});
