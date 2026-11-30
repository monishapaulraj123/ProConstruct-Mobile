import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  StatusBadge,
  ProgressIndicator,
  SectionHeader,
} from '../../components';
import { MOCK_PROJECTS } from '../../data';
import { formatCurrencyINR, formatDate } from '../../utils/formatters';

export default function ProjectDetailScreen({ route, navigation }) {
  const project = route?.params?.project || MOCK_PROJECTS[0];

  return (
    <ScreenContainer
      header={
        <AppHeader
          title={project.code}
          subtitle={project.constructionType}
          showBack
          onBackPress={() => navigation.goBack()}
        />
      }
    >
      {/* Main Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <Text style={styles.title}>{project.name}</Text>
          <StatusBadge status={project.status} />
        </View>
        <Text style={styles.subType}>
          {project.projectType} · {project.areaLabel} · {project.floorsLabel}
        </Text>

        <View style={styles.metaList}>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={16} color={colors.primary} />
            <Text style={styles.metaText}>
              {project.location}, {project.city}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="person-outline" size={16} color={colors.secondaryDark} />
            <Text style={styles.metaText}>Client: {project.clientName}</Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="construct-outline" size={16} color={colors.primary} />
            <Text style={styles.metaText}>
              Supervisor: {project.supervisorName}
            </Text>
          </View>
        </View>

        <ProgressIndicator
          value={project.progress}
          label={`Current Stage: ${project.currentStage}`}
          style={styles.progressBar}
        />
      </View>

      {/* Budget & Timeline Card */}
      <View style={styles.section}>
        <SectionHeader title="Schedule & Budget Snapshot" />
        <View style={styles.infoCard}>
          <View style={styles.kvRow}>
            <Text style={styles.kLabel}>Estimated Budget</Text>
            <Text style={styles.kVal}>
              {formatCurrencyINR(project.estimatedBudget)}
            </Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kLabel}>Utilized to Date</Text>
            <Text style={styles.kVal}>
              {formatCurrencyINR(project.spentAmount)}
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

      {/* Stage Breakdown */}
      <View style={styles.section}>
        <SectionHeader
          title="Construction Stages"
          subtitle="Stage 1 UI mock milestone breakdown"
        />
        <View style={styles.infoCard}>
          {(project.stages || []).map((stage, idx) => (
            <View
              key={idx}
              style={[
                styles.stageItem,
                idx < project.stages.length - 1 && styles.stageBorder,
              ]}
            >
              <View style={styles.stageHeader}>
                <Text style={styles.stageTitle}>
                  {idx + 1}. {stage.title}
                </Text>
                <StatusBadge status={stage.status} />
              </View>
              <ProgressIndicator
                value={stage.progress}
                showLabel={false}
                height={6}
                style={styles.stageProgress}
              />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.stageNotice}>
        <Ionicons
          name="information-circle-outline"
          size={18}
          color={colors.primaryDark}
        />
        <Text style={styles.stageNoticeText}>
          Stage 1 UI Detail View · Live project editing, house planning, and
          document uploads will connect to /api/projects in Stage 2.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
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
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  progressBar: {
    marginTop: spacing.md,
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
  },
  kvLast: {
    borderBottomWidth: 0,
  },
  kLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
  kVal: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  stageItem: {
    paddingVertical: spacing.sm + 2,
  },
  stageBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  stageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.xs,
  },
  stageTitle: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  stageProgress: {
    marginTop: spacing.xs + 2,
  },
  stageNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.lg,
    backgroundColor: colors.secondarySoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.secondary,
    padding: spacing.sm + 2,
  },
  stageNoticeText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    lineHeight: 17,
  },
});
