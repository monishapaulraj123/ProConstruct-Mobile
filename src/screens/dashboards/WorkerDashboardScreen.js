import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  WelcomeHeader,
  SectionHeader,
  ProgressIndicator,
  StatusBadge,
  QuickActionButton,
  PrimaryButton,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel } from '../../utils/roleUtils';
import {
  MOCK_WORKER_TODAY,
  MOCK_WORKER_TASKS,
  MOCK_WORKER_ANNOUNCEMENTS,
  MOCK_NOTIFICATIONS,
} from '../../data';

export default function WorkerDashboardScreen({ navigation }) {
  const { user, role } = useAuth();

  const unreadCount = (MOCK_NOTIFICATIONS.WORKER || []).filter(
    (n) => n.unread
  ).length;

  return (
    <ScreenContainer>
      <WelcomeHeader
        greeting="Good Afternoon,"
        userName={user?.name || 'Field Worker'}
        roleLabel={getRoleDisplayLabel(role)}
        contextSubtitle={
          user?.assigned_site_name ||
          `${MOCK_WORKER_TODAY.siteName} (${MOCK_WORKER_TODAY.siteCode})`
        }
        avatarUrl={user?.avatar}
        notificationCount={unreadCount}
        onNotificationPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      {/* Attendance & Shift Status Card */}
      <View style={styles.section}>
        <SectionHeader
          title="Today's Attendance"
          actionLabel="History"
          onActionPress={() => navigation.navigate('Attendance')}
        />
        <View style={styles.attendanceCard}>
          <View style={styles.attendanceTop}>
            <View style={styles.attendanceTitleWrap}>
              <Text style={styles.siteTitle}>{MOCK_WORKER_TODAY.siteName}</Text>
              <Text style={styles.shiftText}>
                Shift: {MOCK_WORKER_TODAY.shiftTiming}
              </Text>
            </View>
            <StatusBadge status={MOCK_WORKER_TODAY.attendanceStatus} />
          </View>

          <View style={styles.statsStrip}>
            <View style={styles.statCell}>
              <Text style={styles.statLbl}>Check-In</Text>
              <Text style={styles.statVal}>{MOCK_WORKER_TODAY.checkInTime}</Text>
            </View>
            <View style={styles.dividerV} />
            <View style={styles.statCell}>
              <Text style={styles.statLbl}>Logged Today</Text>
              <Text style={styles.statVal}>
                {MOCK_WORKER_TODAY.hoursLoggedLabel}
              </Text>
            </View>
            <View style={styles.dividerV} />
            <View style={styles.statCell}>
              <Text style={styles.statLbl}>This Month</Text>
              <Text style={styles.statVal}>
                {MOCK_WORKER_TODAY.attendanceThisMonth}
              </Text>
            </View>
          </View>

          <PrimaryButton
            title="Open Site Attendance View"
            iconName="location-outline"
            onPress={() => navigation.navigate('Attendance')}
            style={styles.attendanceBtn}
          />
          <Text style={styles.previewHint}>
            Stage 1 UI preview · Live GPS check-in connects in Stage 2
          </Text>
        </View>
      </View>

      {/* Assigned Work Items */}
      <View style={styles.section}>
        <SectionHeader
          title="My Assigned Work"
          subtitle="Today's site tasks"
          actionLabel="All Tasks"
          onActionPress={() => navigation.navigate('MyWork')}
        />
        <View style={styles.stackGap}>
          {MOCK_WORKER_TASKS.map((task) => (
            <View key={task.id} style={styles.taskCard}>
              <View style={styles.taskHeader}>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <StatusBadge status={task.status} />
              </View>
              <View style={styles.taskMetaRow}>
                <View style={styles.metaItem}>
                  <Ionicons
                    name="layers-outline"
                    size={13}
                    color={colors.primary}
                  />
                  <Text style={styles.metaText}>{task.zone}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Ionicons
                    name="time-outline"
                    size={13}
                    color={colors.secondaryDark}
                  />
                  <Text style={styles.metaText}>Target {task.dueTime}</Text>
                </View>
              </View>
              <ProgressIndicator
                value={task.progress}
                label="Task Completion"
                style={styles.taskProgress}
              />
            </View>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <SectionHeader title="Quick Access" />
        <View style={styles.stackGap}>
          <QuickActionButton
            title="My Assigned Work List"
            subtitle="View daily work scope & supervisor instructions"
            iconName="hammer-outline"
            onPress={() => navigation.navigate('MyWork')}
          />
          <QuickActionButton
            title="Site Updates & Safety"
            subtitle="Announcements from your site supervisor"
            iconName="megaphone-outline"
            tone="gold"
            onPress={() => navigation.navigate('Updates')}
          />
        </View>
      </View>

      {/* Site Announcements */}
      <View style={styles.section}>
        <SectionHeader
          title="Site Announcements"
          actionLabel="View All"
          onActionPress={() => navigation.navigate('Updates')}
        />
        <View style={styles.stackGap}>
          {MOCK_WORKER_ANNOUNCEMENTS.map((item) => (
            <View key={item.id} style={styles.announcementCard}>
              <View style={styles.announcementTop}>
                <View style={styles.announcementIcon}>
                  <Ionicons
                    name="megaphone-outline"
                    size={17}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.announcementBody}>
                  <Text style={styles.announcementTitle}>{item.title}</Text>
                  <Text style={styles.announcementDetail}>{item.detail}</Text>
                  <Text style={styles.announcementMeta}>
                    {item.postedBy} · {item.time}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.lg,
  },
  attendanceCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  attendanceTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  attendanceTitleWrap: {
    flex: 1,
  },
  siteTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  shiftText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    marginTop: spacing.md,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statLbl: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  statVal: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
    marginTop: 2,
  },
  dividerV: {
    width: 1,
    height: 28,
    backgroundColor: colors.borderStrong,
  },
  attendanceBtn: {
    marginTop: spacing.md,
  },
  previewHint: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  stackGap: {
    gap: spacing.sm,
  },
  taskCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  taskTitle: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  taskMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.xs + 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  taskProgress: {
    marginTop: spacing.sm,
  },
  announcementCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.secondary,
    ...shadows.card,
  },
  announcementTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  announcementIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.secondarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  announcementBody: {
    flex: 1,
  },
  announcementTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  announcementDetail: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.sm,
    marginTop: 3,
  },
  announcementMeta: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 5,
  },
});
