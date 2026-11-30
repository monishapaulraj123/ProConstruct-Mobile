import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing, typography, shadows } from '../theme';
import ProfileAvatar from './ProfileAvatar';
import NotificationButton from './NotificationButton';

export default function WelcomeHeader({
  greeting = 'Welcome back,',
  userName = 'ProConstruct User',
  roleLabel = 'Member',
  avatarUrl = '',
  contextSubtitle,
  notificationCount = 0,
  onNotificationPress,
  onProfilePress,
  style,
}) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.topRow}>
        <View style={styles.userRow}>
          <ProfileAvatar
            name={userName}
            avatarUrl={avatarUrl}
            size={46}
            onPress={onProfilePress}
            backgroundColor={colors.primaryDark}
            textColor={colors.secondary}
            borderColor={colors.secondary}
          />
          <View style={styles.textBlock}>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.name} numberOfLines={1}>
              {userName}
            </Text>
          </View>
        </View>

        {onNotificationPress ? (
          <NotificationButton
            variant="onPrimary"
            count={notificationCount}
            onPress={onNotificationPress}
          />
        ) : null}
      </View>

      <View style={styles.metaRow}>
        <View style={styles.rolePill}>
          <Text style={styles.rolePillText}>{roleLabel}</Text>
        </View>
        {contextSubtitle ? (
          <Text style={styles.contextText} numberOfLines={1}>
            {contextSubtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    ...shadows.elevated,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  userRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  textBlock: {
    flex: 1,
  },
  greeting: {
    fontSize: typography.sizes.xs,
    color: colors.secondaryLight,
    fontWeight: typography.weights.medium,
  },
  name: {
    fontSize: typography.sizes.xl,
    color: colors.white,
    fontWeight: typography.weights.bold,
    marginTop: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm + 2,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.14)',
    gap: spacing.xs + 2,
  },
  rolePill: {
    backgroundColor: 'rgba(212, 176, 106, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(212, 176, 106, 0.45)',
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  rolePillText: {
    fontSize: typography.sizes.xs,
    color: colors.secondaryLight,
    fontWeight: typography.weights.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  contextText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.88)',
  },
});
