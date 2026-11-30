import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  WelcomeHeader,
  DashboardStatCard,
  SectionHeader,
  ProjectCard,
  QuickActionButton,
  StatusBadge,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel } from '../../utils/roleUtils';
import {
  MOCK_ADMIN_SUMMARY,
  MOCK_PROJECTS,
  MOCK_MATERIALS_INVENTORY,
  MOCK_RECENT_ACTIVITY,
  MOCK_NOTIFICATIONS,
} from '../../data';

export default function AdminDashboardScreen({ navigation }) {
  const { user, role } = useAuth();

  const activeProjects = MOCK_PROJECTS.filter(
    (p) => p.status !== 'Completed'
  );
  const lowStockItems = MOCK_MATERIALS_INVENTORY.filter(
    (m) => m.status === 'Low Stock'
  );
  const unreadCount = (MOCK_NOTIFICATIONS.ADMIN || []).filter(
    (n) => n.unread
  ).length;

  return (
    <ScreenContainer>
      <WelcomeHeader
        greeting="Operations Overview,"
        userName={user?.name || 'Administrator'}
        roleLabel={getRoleDisplayLabel(role)}
        contextSubtitle={user?.email || 'ProConstruct Operations'}
        avatarUrl={user?.avatar}
        notificationCount={unreadCount}
        onNotificationPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      {/* Executive Summary KPIs */}
      <View style={styles.section}>
        <SectionHeader
          title="Portfolio Summary"
          subtitle="Mock construction metrics for Stage 1 layout preview"
        />
        <View style={styles.gridRow}>
          <DashboardStatCard
            label="Total Projects"
            value={String(MOCK_ADMIN_SUMMARY.totalProjects)}
            subtitle={`${MOCK_ADMIN_SUMMARY.averageProgress}% Avg`}
            iconName="folder-open-outline"
            tone="primary"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Projects')}
          />
          <DashboardStatCard
            label="Active Sites"
            value={String(MOCK_ADMIN_SUMMARY.activeProjects)}
            subtitle="In Execution"
            iconName="construct-outline"
            tone="gold"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Projects')}
          />
        </View>

        <View style={[styles.gridRow, styles.gridRowGapTop]}>
          <DashboardStatCard
            label="Completed"
            value={String(MOCK_ADMIN_SUMMARY.completedProjects)}
            subtitle="Handed Over"
            iconName="checkmark-done-outline"
            tone="success"
            style={styles.gridItem}
          />
          <DashboardStatCard
            label="Total Workers"
            value={String(MOCK_ADMIN_SUMMARY.totalWorkers)}
            subtitle="Across Sites"
            iconName="people-outline"
            tone="primary"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Workforce')}
          />
        </View>

        <View style={[styles.highlightCard, styles.gridRowGapTop]}>
          <View style={styles.highlightLeft}>
            <View style={styles.highlightIcon}>
              <Ionicons
                name="hourglass-outline"
                size={20}
                color={colors.warningDark}
              />
            </View>
            <View style={styles.highlightTextWrap}>
              <Text style={styles.highlightTitle}>Pending Requests & Approvals</Text>
              <Text style={styles.highlightSub}>
                Material requisitions & attendance adjustments
              </Text>
            </View>
          </View>
          <View style={styles.highlightBadge}>
            <Text style={styles.highlightCount}>
              {MOCK_ADMIN_SUMMARY.pendingRequests}
            </Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.stackGap}>
          <QuickActionButton
            title="Browse All Projects"
            subtitle="Inspect stage progress, budgets & timelines"
            iconName="business-outline"
            onPress={() => navigation.navigate('Projects')}
          />
          <QuickActionButton
            title="Workforce & Attendance"
            subtitle="Employee roster and site attendance module"
            iconName="people-outline"
            tone="gold"
            onPress={() => navigation.navigate('Workforce')}
          />
          <QuickActionButton
            title="Materials & Inventory"
            subtitle={`${lowStockItems.length} low-stock alerts across sites`}
            iconName="cube-outline"
            onPress={() => navigation.navigate('Inventory')}
          />
        </View>
      </View>

      {/* Project Overview */}
      <View style={styles.section}>
        <SectionHeader
          title="Project Overview"
          subtitle="Active sites & execution progress"
          actionLabel="View All"
          onActionPress={() => navigation.navigate('Projects')}
        />
        <View style={styles.stackGap}>
          {activeProjects.slice(0, 2).map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onPress={() =>
                navigation.navigate('ProjectDetail', { project })
              }
            />
          ))}
        </View>
      </View>

      {/* Inventory Low-Stock Alert Snapshot */}
      <View style={styles.section}>
        <SectionHeader
          title="Material Stock Alerts"
          actionLabel="Inventory"
          onActionPress={() => navigation.navigate('Inventory')}
        />
        <View style={styles.alertCard}>
          {lowStockItems.map((item, idx) => (
            <View
              key={item.id}
              style={[
                styles.alertRow,
                idx < lowStockItems.length - 1 && styles.rowBorder,
              ]}
            >
              <View style={styles.alertInfo}>
                <Text style={styles.alertItemName}>{item.name}</Text>
                <Text style={styles.alertLocation}>
                  {item.location} · Min {item.minLevel} {item.unit}
                </Text>
              </View>
              <StatusBadge
                label={`${item.stockQty} ${item.unit}`}
                tone="warning"
              />
            </View>
          ))}
        </View>
      </View>

      {/* Recent Site Activity */}
      <View style={styles.section}>
        <SectionHeader title="Recent Site Activity" />
        <View style={styles.activityCard}>
          {MOCK_RECENT_ACTIVITY.map((act, idx) => (
            <View
              key={act.id}
              style={[
                styles.activityRow,
                idx < MOCK_RECENT_ACTIVITY.length - 1 && styles.rowBorder,
              ]}
            >
              <View style={styles.activityIcon}>
                <Ionicons name={act.iconName} size={17} color={colors.primary} />
              </View>
              <View style={styles.activityBody}>
                <Text style={styles.activityTitle}>{act.title}</Text>
                <Text style={styles.activitySub}>{act.subtitle}</Text>
                <Text style={styles.activityTime}>{act.time}</Text>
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
  gridRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  gridRowGapTop: {
    marginTop: spacing.sm,
  },
  gridItem: {
    flex: 1,
  },
  highlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.secondarySoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.secondary,
    padding: spacing.sm + 2,
    gap: spacing.sm,
  },
  highlightLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  highlightIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightTextWrap: {
    flex: 1,
  },
  highlightTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
  },
  highlightSub: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 1,
  },
  highlightBadge: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  highlightCount: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.extrabold,
    color: colors.white,
  },
  stackGap: {
    gap: spacing.sm,
  },
  alertCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    ...shadows.card,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  alertInfo: {
    flex: 1,
  },
  alertItemName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  alertLocation: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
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
    alignItems: 'flex-start',
    paddingVertical: spacing.sm + 2,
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
    color: colors.textSecondary,
    marginTop: 2,
  },
  activityTime: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
});
