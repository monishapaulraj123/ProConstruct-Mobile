import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../theme';

const ACCENTS = {
  primary: {
    iconBg: colors.primarySoft,
    iconColor: colors.primary,
    borderAccent: colors.primary,
  },
  gold: {
    iconBg: colors.secondarySoft,
    iconColor: colors.secondaryDark,
    borderAccent: colors.secondary,
  },
  success: {
    iconBg: colors.successLight,
    iconColor: colors.success,
    borderAccent: colors.success,
  },
  warning: {
    iconBg: colors.warningLight,
    iconColor: colors.warningDark,
    borderAccent: colors.warning,
  },
};

export default function DashboardStatCard({
  label,
  value,
  subtitle,
  iconName = 'stats-chart-outline',
  tone = 'primary',
  onPress,
  style,
}) {
  const palette = ACCENTS[tone] || ACCENTS.primary;
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.card,
        { borderTopColor: palette.borderAccent },
        style,
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconBox, { backgroundColor: palette.iconBg }]}>
          <Ionicons name={iconName} size={18} color={palette.iconColor} />
        </View>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={2}>
        {label}
      </Text>
    </Container>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
    borderTopWidth: 3,
    ...shadows.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs + 2,
    gap: spacing.xs,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    flex: 1,
    textAlign: 'right',
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.medium,
  },
  value: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    color: colors.textPrimary,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
