import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, buttonSizes, typography, shadows } from '../theme';

export default function PrimaryButton({
  title,
  onPress,
  iconName,
  rightIconName,
  loading = false,
  disabled = false,
  size = 'md',
  style,
  textStyle,
}) {
  const sizeSpec = buttonSizes[size] || buttonSizes.md;
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.82}
      accessibilityRole="button"
      style={[
        styles.button,
        {
          minHeight: sizeSpec.height,
          paddingHorizontal: sizeSpec.paddingHorizontal,
          borderRadius: sizeSpec.borderRadius,
        },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <View style={styles.row}>
          <ActivityIndicator size="small" color={colors.white} />
          <Text style={[styles.text, { fontSize: sizeSpec.fontSize }, textStyle]}>
            Please wait...
          </Text>
        </View>
      ) : (
        <View style={styles.row}>
          {iconName ? (
            <Ionicons name={iconName} size={18} color={colors.secondary} />
          ) : null}
          <Text style={[styles.text, { fontSize: sizeSpec.fontSize }, textStyle]}>
            {title}
          </Text>
          {rightIconName ? (
            <Ionicons name={rightIconName} size={18} color={colors.secondary} />
          ) : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  disabled: {
    opacity: 0.6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    color: colors.white,
    fontWeight: typography.weights.bold,
    letterSpacing: 0.2,
  },
});
