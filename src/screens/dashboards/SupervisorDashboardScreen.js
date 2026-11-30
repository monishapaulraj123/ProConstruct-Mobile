import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  WelcomeHeader,
  DashboardStatCard,
  SectionHeader,
  ProgressIndicator,
  ProjectCard,
  QuickActionButton,
  StatusBadge,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel } from '../../utils/roleUtils';
import {
  MOCK_ASSIGNED_SITE,
  MOCK_SUPERVISOR_ATTENDANCE_SUMMARY,
  MOCK_SITE_CREW,
  MOCK_SUPERVISOR_MATERIAL_SUMMARY,
  MOCK_PROJECTS,
  MOCK_RECENT_ACTIVITY,
  MOCK_NOTIFICATIONS,
} from '../../data';

export default function SupervisorDashboardScreen({ navigation }) {
  const { user, role } = useAuth();

  const assignedProjects = MOCK_PROJECTS.filter(
    (p) => p.supervisorName === 'Arun Prakash'
  );
  const unreadCount = (MOCK_NOTIFICATIONS.SUPERVISOR || []).filter(
    (n) => n.unread
  ).length;

  return (
    <ScreenContainer>
      <WelcomeHeader
        greeting="Site Operations,"
        userName={user?.name || 'Site Supervisor'}
        roleLabel={getRoleDisplayLabel(role)}
        contextSubtitle={user?.assigned_site_name || MOCK_ASSIGNED_SITE.siteName}
        avatarUrl={user?.avatar}
        notificationCount={unreadCount}
        onNotificationPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      {/* Assigned Site Card */}
      <View style={styles.section}>
        <SectionHeader
          title="Assigned Construction Site"
          actionLabel="Site Details"
          onActionPress={() => navigation.navigate('Site')}
        />
        <View style={styles.siteCard}>
          <View style={styles.siteTopRow}>
            <View style={styles.siteTitleWrap}>
              <Text style={styles.siteCode}>
                {MOCK_ASSIGNED_SITE.siteCode} · {MOCK_ASSIGNED_SITE.projectCode}
              </Text>
              <Text style={styles.siteName}>{MOCK_ASSIGNED_SITE.siteName}</Text>
            </View>
            <StatusBadge label="Active Site" tone="success" />
          </View>

          <View style={styles.siteMetaRow}>
            <Ionicons name="location-outline" size={14} color={colors.primary} />
            <Text style={styles.siteMetaText}>
              {MOCK_ASSIGNED_SITE.address}
            </Text>
          </View>
          <View style={styles.siteMetaRow}>
            <Ionicons name="time-outline" size={14} color={colors.secondaryDark} />
            <Text style={styles.siteMetaText}>
              Shift: {MOCK_ASSIGNED_SITE.shiftWindow} · Radius{' '}
              {MOCK_ASSIGNED_SITE.geofenceRadiusMeters}m
            </Text>
          </View>

          <View style={styles.milestoneBox}>
            <Text style={styles.milestoneLabel}>Current Site Focus</Text>
            <Text style={styles.milestoneText}>
              {MOCK_ASSIGNED_SITE.currentMilestone}
            </Text>
          </View>

          <ProgressIndicator
            value={MOCK_ASSIGNED_SITE.siteProgress}
            label="Overall Site Progress"
            style={styles.progressBar}
          />
        </View>
      </View>

      {/* Attendance & Crew Summary */}
      <View style={styles.section}>
        <SectionHeader
          title="Today's Crew Attendance"
          actionLabel="Attendance"
          onActionPress={() => navigation.navigate('Attendance')}
        />
        <View style={styles.gridRow}>
          <DashboardStatCard
            label="Present Today"
            value={`${MOCK_SUPERVISOR_ATTENDANCE_SUMMARY.presentToday}/${MOCK_SUPERVISOR_ATTENDANCE_SUMMARY.totalAssigned}`}
            subtitle={`${MOCK_SUPERVISOR_ATTENDANCE_SUMMARY.onSiteNow} On Site`}
            iconName="checkmark-circle-outline"
            tone="success"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Attendance')}
          />
          <DashboardStatCard
            label="Absent / Late"
            value={`${MOCK_SUPERVISOR_ATTENDANCE_SUMMARY.absentCount} / ${MOCK_SUPERVISOR_ATTENDANCE_SUMMARY.lateCheckIns}`}
            subtitle={`${MOCK_SUPERVISOR_ATTENDANCE_SUMMARY.pendingCorrections} Corrections`}
            iconName="alert-circle-outline"
            tone="warning"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Attendance')}
          />
        </View>

        <View style={styles.crewCard}>
          {MOCK_SITE_CREW.slice(0, 3).map((member, idx) => (
            <View
              key={member.id}
              style={[
                styles.crewRow,
                idx < 2 && styles.rowBorder,
              ]}
            >
              <View style={styles.crewInfo}>
                <Text style={styles.crewName}>
                  {member.name} ·{' '}
                  <Text style={styles.crewTrade}>{member.trade}</Text>
                </Text>
                <Text style={styles.crewTask} numberOfLines={1}>
                  {member.currentTask}
                </Text>
              </View>
              <View style={styles.crewRight}>
                <StatusBadge status={member.status} />
                <Text style={styles.crewTime}>{member.checkInTime}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Material Requests Summary */}
      <View style={styles.section}>
        <SectionHeader
          title="Materials & Requests"
          actionLabel="Materials"
          onActionPress={() => navigation.navigate('Materials')}
        />
        <View style={styles.materialCard}>
          <View style={styles.materialCounters}>
            <View style={styles.counterChip}>
              <Text style={styles.counterVal}>
                {MOCK_SUPERVISOR_MATERIAL_SUMMARY.pendingRequests}
              </Text>
              <Text style={styles.counterLbl}>Pending</Text>
            </View>
            <View style={styles.counterChip}>
              <Text style={styles.counterVal}>
                {MOCK_SUPERVISOR_MATERIAL_SUMMARY.deliveriesScheduledToday}
              </Text>
              <Text style={styles.counterLbl}>Delivery Today</Text>
            </View>
            <View style={styles.counterChip}>
              <Text style={styles.counterVal}>
                {MOCK_SUPERVISOR_MATERIAL_SUMMARY.lowStockItemsCount}
              </Text>
              <Text style={styles.counterLbl}>Low Stock</Text>
            </View>
          </View>

          {MOCK_SUPERVISOR_MATERIAL_SUMMARY.recentRequests.map((req, idx) => (
            <View
              key={req.id}
              style={[
                styles.reqRow,
                idx <
                  MOCK_SUPERVISOR_MATERIAL_SUMMARY.recentRequests.length - 1 &&
                  styles.rowBorder,
              ]}
            >
              <View style={styles.reqInfo}>
                <Text style={styles.reqTitle}>{req.materialName}</Text>
                <Text style={styles.reqMeta}>
                  {req.code} · {req.quantityLabel}
                </Text>
              </View>
              <StatusBadge status={req.status} />
            </View>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <SectionHeader title="Supervisor Quick Actions" />
        <View style={styles.stackGap}>
          <QuickActionButton
            title="Site Attendance Overview"
            subtitle="Check crew presence & correction requests"
            iconName="people-outline"
            onPress={() => navigation.navigate('Attendance')}
          />
          <QuickActionButton
            title="Material Requisitions"
            subtitle="Review site material requests & stock"
            iconName="cube-outline"
            tone="gold"
            onPress={() => navigation.navigate('Materials')}
          />
          <QuickActionButton
            title="Site Progress & Logs"
            subtitle="Daily site inspection & stage tracking"
            iconName="clipboard-outline"
            onPress={() => navigation.navigate('Site')}
          />
        </View>
      </View>

      {/* Assigned Projects */}
      <View style={styles.section}>
        <SectionHeader title="Assigned Projects" />
        <View style={styles.stackGap}>
          {assignedProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              compact
              onPress={() =>
                navigation.navigate('ProjectDetail', { project })
              }
            />
          ))}
        </View>
      </View>

      {/* Recent Site Activity */}
      <View style={styles.section}>
        <SectionHeader title="Recent Site Activity" />
        <View style={styles.activityCard}>
          {MOCK_RECENT_ACTIVITY.slice(0, 3).map((act, idx) => (
            <View
              key={act.id}
              style={[
                styles.activityRow,
                idx < 2 && styles.rowBorder,
              ]}
            >
              <View style={styles.activityIcon}>
                <Ionicons name={act.iconName} size={17} color={colors.primary} />
              </View>
              <View style={styles.activityBody}>
                <Text style={styles.activityTitle}>{act.title}</Text>
                <Text style={styles.activitySub}>{act.time}</Text>
              </View>
              <StatusBadge status={act.status} />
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
  siteCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  siteTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  siteTitleWrap: {
    flex: 1,
  },
  siteCode: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.semibold,
  },
  siteName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  siteMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 5,
  },
  siteMetaText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    flex: 1,
  },
  milestoneBox: {
    backgroundColor: colors.surfaceTint,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
  milestoneLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.semibold,
  },
  milestoneText: {
    fontSize: typography.sizes.sm,
    color: colors.textAccent,
    fontWeight: typography.weights.semibold,
    marginTop: 2,
  },
  progressBar: {
    marginTop: spacing.sm + 2,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  gridItem: {
    flex: 1,
  },
  crewCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginTop: spacing.sm,
    ...shadows.card,
  },
  crewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  crewInfo: {
    flex: 1,
  },
  crewName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  crewTrade: {
    fontWeight: typography.weights.medium,
    color: colors.textMuted,
  },
  crewTask: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  crewRight: {
    alignItems: 'flex-end',
    gap: 3,
  },
  crewTime: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  materialCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.card,
  },
  materialCounters: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  counterChip: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radius.sm,
    paddingVertical: spacing.xs + 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  counterVal: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.extrabold,
    color: colors.textAccent,
  },
  counterLbl: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 1,
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs + 2,
    gap: spacing.sm,
  },
  reqInfo: {
    flex: 1,
  },
  reqTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  reqMeta: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 1,
  },
  stackGap: {
    gap: spacing.sm,
  },
  activityCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    ...shadows.card,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  activityIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityBody: {
    flex: 1,
  },
  activityTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  activitySub: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
});
