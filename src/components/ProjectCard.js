import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../theme';
import { formatShortINR, formatDate } from '../utils/formatters';
import StatusBadge from './StatusBadge';
import ProgressIndicator from './ProgressIndicator';

export default function ProjectCard({
  project,
  onPress,
  compact = false,
  style,
}) {
  if (!project) return null;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      disabled={!onPress}
      style={[styles.card, style]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.code}>
            {project.code} · {project.constructionType}
          </Text>
          <Text style={styles.title} numberOfLines={1}>
            {project.name}
          </Text>
        </View>
        <StatusBadge status={project.status} />
      </View>

      <View style={styles.metaGrid}>
        <View style={styles.metaItem}>
          <Ionicons name="location-outline" size={14} color={colors.primary} />
          <Text style={styles.metaText} numberOfLines={1}>
            {project.location}, {project.city}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="person-outline" size={14} color={colors.secondaryDark} />
          <Text style={styles.metaText} numberOfLines={1}>
            Sup: {project.supervisorName}
          </Text>
        </View>
      </View>

      {project.currentStage ? (
        <View style={styles.stageChip}>
          <Ionicons name="layers-outline" size={14} color={colors.primaryDark} />
          <Text style={styles.stageText} numberOfLines={1}>
            Stage: {project.currentStage}
          </Text>
        </View>
      ) : null}

      <ProgressIndicator
        value={project.progress}
        label="Completion"
        style={styles.progress}
      />

      {!compact ? (
        <View style={styles.footerRow}>
          <View>
            <Text style={styles.footerLabel}>Est. Budget</Text>
            <Text style={styles.footerValue}>
              {formatShortINR(project.estimatedBudget)}
            </Text>
          </View>
          <View style={styles.footerCenter}>
            <Text style={styles.footerLabel}>Crew</Text>
            <Text style={styles.footerValue}>{project.workersAssigned} Workers</Text>
          </View>
          <View style={styles.footerRight}>
            <Text style={styles.footerLabel}>Target Date</Text>
            <Text style={styles.footerValue}>
              {formatDate(project.expectedCompletion)}
            </Text>
          </View>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  titleWrap: {
    flex: 1,
  },
  code: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.semibold,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs + 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: '48%',
  },
  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  stageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceTint,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 6,
    marginTop: spacing.xs + 2,
  },
  stageText: {
    fontSize: typography.sizes.sm,
    color: colors.textAccent,
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  progress: {
    marginTop: spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm + 2,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  footerCenter: {
    alignItems: 'center',
  },
  footerRight: {
    alignItems: 'flex-end',
  },
  footerLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  footerValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
});
