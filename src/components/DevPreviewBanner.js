import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../theme';
import { usePreviewRole } from '../context/PreviewRoleContext';

/**
 * Stage 1 Development-Only Banner
 * Clearly indicates that the current view is a non-authenticated UI preview.
 */
export default function DevPreviewBanner({ onSwitchRole }) {
  const { activeProfile, exitPreview } = usePreviewRole();

  if (!activeProfile) return null;

  return (
    <View style={styles.banner}>
      <View style={styles.leftRow}>
        <Ionicons name="flask-outline" size={16} color={colors.secondaryDark} />
        <Text style={styles.text} numberOfLines={1}>
          STAGE 1 UI PREVIEW · {activeProfile.badgeText.toUpperCase()}
        </Text>
      </View>

      <View style={styles.actions}>
        {onSwitchRole ? (
          <TouchableOpacity
            onPress={onSwitchRole}
            hitSlop={6}
            style={styles.pillBtn}
          >
            <Text style={styles.pillText}>Switch</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity
          onPress={exitPreview}
          hitSlop={6}
          style={[styles.pillBtn, styles.exitBtn]}
        >
          <Text style={styles.exitText}>Exit</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.secondarySoft,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    gap: spacing.xs,
  },
  leftRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  text: {
    flex: 1,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
    letterSpacing: 0.3,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pillBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.secondaryDark,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  exitBtn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  exitText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
});
