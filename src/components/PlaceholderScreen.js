import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../theme';
import StatusBadge from './StatusBadge';
import SecondaryButton from './SecondaryButton';

export default function PlaceholderScreen({
  title,
  subtitle,
  description,
  iconName = 'construct-outline',
  roleLabel,
  plannedFeatures = [],
  endpointHint,
  actionLabel = 'Back to Home',
  onActionPress,
}) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        <View style={styles.badgeRow}>
          <StatusBadge label="Stage 2 Module" tone="gold" />
          {roleLabel ? <StatusBadge label={roleLabel} tone="success" /> : null}
        </View>

        <View style={styles.iconCircle}>
          <Ionicons name={iconName} size={32} color={colors.primary} />
        </View>

        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

        <Text style={styles.description}>
          {description ||
            'This mobile module shell is prepared in Stage 1 navigation and will connect to the Construction-PMS REST backend in Stage 2.'}
        </Text>

        {plannedFeatures.length > 0 ? (
          <View style={styles.featureBox}>
            <Text style={styles.featureHeader}>Planned Mobile Capabilities</Text>
            {plannedFeatures.map((item, idx) => (
              <View key={idx} style={styles.featureRow}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.featureText}>{item}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {endpointHint ? (
          <View style={styles.endpointPill}>
            <Ionicons name="server-outline" size={14} color={colors.textMuted} />
            <Text style={styles.endpointText}>{endpointHint}</Text>
          </View>
        ) : null}

        {onActionPress ? (
          <SecondaryButton
            title={actionLabel}
            iconName="home-outline"
            onPress={onActionPress}
            style={styles.actionBtn}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    padding: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.card,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.primarySoft,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.secondaryDark,
    fontWeight: typography.weights.semibold,
    marginTop: 4,
    textAlign: 'center',
  },
  description: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.lineHeights.md,
    marginTop: spacing.sm,
  },
  featureBox: {
    width: '100%',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureHeader: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
    marginBottom: spacing.xs,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: 4,
  },
  featureText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  endpointPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    backgroundColor: colors.neutralLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  endpointText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.medium,
  },
  actionBtn: {
    width: '100%',
    marginTop: spacing.lg,
  },
});
