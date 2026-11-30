import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, buttonSizes, typography } from '../theme';

export default function SecondaryButton({
  title,
  onPress,
  iconName,
  disabled = false,
  size = 'md',
  variant = 'outline',
  style,
  textStyle,
}) {
  const sizeSpec = buttonSizes[size] || buttonSizes.md;
  const isGoldTint = variant === 'gold';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.78}
      accessibilityRole="button"
      style={[
        styles.button,
        {
          minHeight: sizeSpec.height,
          paddingHorizontal: sizeSpec.paddingHorizontal,
          borderRadius: sizeSpec.borderRadius,
        },
        isGoldTint ? styles.goldButton : styles.outlineButton,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.row}>
        {iconName ? (
          <Ionicons
            name={iconName}
            size={17}
            color={isGoldTint ? colors.textPrimary : colors.primary}
          />
        ) : null}
        <Text
          style={[
            styles.text,
            { fontSize: sizeSpec.fontSize },
            isGoldTint ? styles.goldText : styles.outlineText,
            textStyle,
          ]}
        >
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  outlineButton: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
  },
  goldButton: {
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondary,
  },
  disabled: {
    opacity: 0.55,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  text: {
    fontWeight: typography.weights.semibold,
  },
  outlineText: {
    color: colors.primaryDark,
  },
  goldText: {
    color: colors.textPrimary,
  },
});
