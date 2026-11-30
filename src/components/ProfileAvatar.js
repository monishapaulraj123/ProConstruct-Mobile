import React, { useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { colors, typography } from '../theme';
import { getInitials } from '../utils/formatters';

export default function ProfileAvatar({
  name = 'ProConstruct User',
  avatarUrl = '',
  size = 42,
  onPress,
  backgroundColor = colors.primarySoft,
  textColor = colors.primaryDark,
  borderColor = colors.secondary,
  style,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = getInitials(name);
  const showImage =
    typeof avatarUrl === 'string' &&
    avatarUrl.trim().length > 0 &&
    !imageFailed;

  const content = (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          borderColor,
        },
        style,
      ]}
    >
      {showImage ? (
        <Image
          source={{ uri: avatarUrl.trim() }}
          onError={() => setImageFailed(true)}
          style={{
            width: size - 3,
            height: size - 3,
            borderRadius: (size - 3) / 2,
          }}
        />
      ) : (
        <Text
          style={[
            styles.initials,
            {
              color: textColor,
              fontSize: Math.round(size * 0.36),
            },
          ]}
        >
          {initials}
        </Text>
      )}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        hitSlop={6}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  circle: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    fontWeight: typography.weights.bold,
    letterSpacing: 0.4,
  },
});
