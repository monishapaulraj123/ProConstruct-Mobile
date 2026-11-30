import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, typography, spacing } from '../theme';

export default function ProgressIndicator({
  value = 0,
  label = 'Progress',
  showLabel = true,
  height = 8,
  trackColor = colors.neutralLight,
  fillColor = colors.primary,
  style,
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <View style={style}>
      {showLabel ? (
        <View style={styles.labelRow}>
          <Text style={styles.labelText}>{label}</Text>
          <Text style={styles.percentText}>{clamped}%</Text>
        </View>
      ) : null}
      <View style={[styles.track, { height, backgroundColor: trackColor }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              height,
              backgroundColor: clamped === 100 ? colors.success : fillColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xxs + 2,
  },
  labelText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    fontWeight: typography.weights.medium,
  },
  percentText: {
    fontSize: typography.sizes.sm,
    color: colors.textAccent,
    fontWeight: typography.weights.bold,
  },
  track: {
    width: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: radius.pill,
  },
});
