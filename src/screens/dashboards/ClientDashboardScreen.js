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
  StatusBadge,
  QuickActionButton,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel } from '../../utils/roleUtils';
import { formatShortINR, formatDate } from '../../utils/formatters';
import {
  MOCK_CLIENT_DASHBOARD,
  MOCK_PROJECTS,
  MOCK_NOTIFICATIONS,
} from '../../data';

export default function ClientDashboardScreen({ navigation }) {
  const { user, role } = useAuth();

  const clientProject = MOCK_PROJECTS[0];
  const unreadCount = (MOCK_NOTIFICATIONS.CLIENT || []).filter(
    (n) => n.unread
  ).length;

  return (
    <ScreenContainer>
      <WelcomeHeader
        greeting="Project Portal,"
        userName={user?.name || 'Client'}
        roleLabel={getRoleDisplayLabel(role)}
        contextSubtitle={user?.email || MOCK_CLIENT_DASHBOARD.projectName}
        avatarUrl={user?.avatar}
        notificationCount={unreadCount}
        onNotificationPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      {/* Assigned Project Overview */}
      <View style={styles.section}>
        <SectionHeader
          title="Your Construction Project"
          actionLabel="Full Details"
          onActionPress={() =>
            navigation.navigate('ProjectDetail', { project: clientProject })
          }
        />
        <View style={styles.projectOverviewCard}>
          <View style={styles.overviewTop}>
            <View style={styles.overviewTitleWrap}>
              <Text style={styles.projectCode}>
                {MOCK_CLIENT_DASHBOARD.projectCode}
              </Text>
              <Text style={styles.projectTitle}>
                {MOCK_CLIENT_DASHBOARD.projectName}
              </Text>
            </View>
            <StatusBadge status="In Progress" />
          </View>

          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={14} color={colors.primary} />
            <Text style={styles.metaText}>
              {MOCK_CLIENT_DASHBOARD.location}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons
              name="person-outline"
              size={14}
              color={colors.secondaryDark}
            />
            <Text style={styles.metaText}>
              Site Supervisor: {MOCK_CLIENT_DASHBOARD.supervisorName}
            </Text>
          </View>

          <ProgressIndicator
            value={MOCK_CLIENT_DASHBOARD.overallProgress}
            label={`Stage: ${MOCK_CLIENT_DASHBOARD.currentStageName}`}
            style={styles.progressBar}
          />

          <View style={styles.handoverStrip}>
            <Ionicons name="calendar-outline" size={15} color={colors.primaryDark} />
            <Text style={styles.handoverText}>
              Estimated Handover:{' '}
              <Text style={styles.handoverDate}>
                {formatDate(MOCK_CLIENT_DASHBOARD.expectedHandover)}
              </Text>
            </Text>
          </View>
        </View>
      </View>

      {/* Construction Stage Stepper */}
      <View style={styles.section}>
        <SectionHeader
          title="Construction Stage"
          subtitle="Current milestone visibility"
        />
        <View style={styles.stepperCard}>
          <View style={styles.stepperGrid}>
            {MOCK_CLIENT_DASHBOARD.stages.map((stage, idx) => {
              const isDone = stage.status === 'Completed';
              const isActive = stage.status === 'In Progress';
              return (
                <View key={stage.key} style={styles.stageStepItem}>
                  <View
                    style={[
                      styles.stepCircle,
                      isDone && styles.stepCircleDone,
                      isActive && styles.stepCircleActive,
                    ]}
                  >
                    {isDone ? (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={colors.white}
                      />
                    ) : (
                      <Text
                        style={[
                          styles.stepNumber,
                          isActive && styles.stepNumberActive,
                        ]}
                      >
                        {idx + 1}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      isActive && styles.stepLabelActive,
                    ]}
                    numberOfLines={2}
                  >
                    {stage.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Payment & Document Summary */}
      <View style={styles.section}>
        <SectionHeader
          title="Payments & Documents"
          actionLabel="Documents"
          onActionPress={() => navigation.navigate('Documents')}
        />
        <View style={styles.gridRow}>
          <DashboardStatCard
            label="Paid to Date"
            value={formatShortINR(
              MOCK_CLIENT_DASHBOARD.paymentSummary.totalPaid
            )}
            subtitle={`of ${formatShortINR(
              MOCK_CLIENT_DASHBOARD.paymentSummary.totalContractValue
            )}`}
            iconName="wallet-outline"
            tone="primary"
            style={styles.gridItem}
          />
          <DashboardStatCard
            label="Project Docs"
            value={String(MOCK_CLIENT_DASHBOARD.documentsSummary.length)}
            subtitle="Verified Files"
            iconName="document-text-outline"
            tone="gold"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Documents')}
          />
        </View>

        <View style={styles.milestonePayCard}>
          <View style={styles.milestonePayLeft}>
            <Text style={styles.milestonePayLabel}>Next Scheduled Milestone</Text>
            <Text style={styles.milestonePayTitle}>
              {MOCK_CLIENT_DASHBOARD.paymentSummary.nextMilestoneLabel}
            </Text>
            <Text style={styles.milestonePayDue}>
              Target Date:{' '}
              {formatDate(MOCK_CLIENT_DASHBOARD.paymentSummary.nextDueDate)}
            </Text>
          </View>
          <View style={styles.milestonePayRight}>
            <Text style={styles.milestonePayAmt}>
              {formatShortINR(
                MOCK_CLIENT_DASHBOARD.paymentSummary.nextMilestoneAmount
              )}
            </Text>
            <StatusBadge
              status={MOCK_CLIENT_DASHBOARD.paymentSummary.paymentStatus}
            />
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <SectionHeader title="Client Actions" />
        <View style={styles.stackGap}>
          <QuickActionButton
            title="View Project Overview"
            subtitle="Stages, timeline & site contact details"
            iconName="business-outline"
            onPress={() => navigation.navigate('Project')}
          />
          <QuickActionButton
            title="Site Progress Updates"
            subtitle="Latest supervisor updates from site"
            iconName="newspaper-outline"
            tone="gold"
            onPress={() => navigation.navigate('Updates')}
          />
          <QuickActionButton
            title="Plans & Payment Documents"
            subtitle="Floor plans, receipts & lab test certificates"
            iconName="folder-outline"
            onPress={() => navigation.navigate('Documents')}
          />
        </View>
      </View>

      {/* Recent Project Updates */}
      <View style={styles.section}>
        <SectionHeader
          title="Recent Project Updates"
          actionLabel="All Updates"
          onActionPress={() => navigation.navigate('Updates')}
        />
        <View style={styles.updatesCard}>
          {MOCK_CLIENT_DASHBOARD.recentUpdates.map((upd, idx) => (
            <View
              key={upd.id}
              style={[
                styles.updateRow,
                idx < MOCK_CLIENT_DASHBOARD.recentUpdates.length - 1 &&
                  styles.rowBorder,
              ]}
            >
              <View style={styles.updateDot} />
              <View style={styles.updateBody}>
                <View style={styles.updateTopRow}>
                  <Text style={styles.updateTitle}>{upd.title}</Text>
                </View>
                <Text style={styles.updateNote}>{upd.note}</Text>
                <Text style={styles.updateMeta}>
                  {upd.stage} · {formatDate(upd.date)}
                </Text>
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
  projectOverviewCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  overviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  overviewTitleWrap: {
    flex: 1,
  },
  projectCode: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.semibold,
  },
  projectTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    flex: 1,
  },
  progressBar: {
    marginTop: spacing.md,
  },
  handoverStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm + 2,
    backgroundColor: colors.surfaceTint,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    borderRadius: radius.sm,
  },
  handoverText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  handoverDate: {
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
  },
  stepperCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  stepperGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  stageStepItem: {
    width: '31%',
    alignItems: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.neutralLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  stepCircleDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  stepCircleActive: {
    backgroundColor: colors.primary,
    borderColor: colors.secondary,
    borderWidth: 2,
  },
  stepNumber: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
  },
  stepNumberActive: {
    color: colors.white,
  },
  stepLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 5,
    fontWeight: typography.weights.medium,
  },
  stepLabelActive: {
    color: colors.textAccent,
    fontWeight: typography.weights.bold,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  gridItem: {
    flex: 1,
  },
  milestonePayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.secondarySoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.secondary,
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  milestonePayLeft: {
    flex: 1,
  },
  milestonePayLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.semibold,
  },
  milestonePayTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  milestonePayDue: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  milestonePayRight: {
    alignItems: 'flex-end',
    gap: 5,
  },
  milestonePayAmt: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.extrabold,
    color: colors.textAccent,
  },
  stackGap: {
    gap: spacing.sm,
  },
  updatesCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    ...shadows.card,
  },
  updateRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
  },
  updateDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.secondaryDark,
    marginTop: 6,
  },
  updateBody: {
    flex: 1,
  },
  updateTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  updateTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  updateNote: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 3,
    lineHeight: typography.lineHeights.sm,
  },
  updateMeta: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 4,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
});
