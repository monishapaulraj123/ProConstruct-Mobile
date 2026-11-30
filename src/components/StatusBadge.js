import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, typography, spacing } from '../theme';
import { getStatusTone } from '../utils/formatters';

const TONE_MAP = {
  success: {
    bg: colors.successLight,
    text: colors.successText,
    dot: colors.success,
  },
  gold: {
    bg: colors.secondaryBadgeBg,
    text: colors.textAccent,
    dot: colors.secondaryDark,
  },
  warning: {
    bg: colors.warningLight,
    text: colors.warningDark,
    dot: colors.warning,
  },
  error: {
    bg: colors.errorLight,
    text: colors.error,
    dot: colors.errorBright,
  },
  neutral: {
    bg: colors.neutralLight,
    text: colors.textSecondary,
    dot: colors.neutral,
  },
};

export default function StatusBadge({ label, status, tone, style }) {
  const displayLabel = label || status || 'Status';
  const resolvedTone = tone || getStatusTone(displayLabel);
  const palette = TONE_MAP[resolvedTone] || TONE_MAP.neutral;

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <View style={[styles.dot, { backgroundColor: palette.dot }]} />
      <Text style={[styles.text, { color: palette.text }]} numberOfLines={1}>
        {displayLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
});
