import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  ProfileAvatar,
  StatusBadge,
  PrimaryButton,
  SectionHeader,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel } from '../../utils/roleUtils';
import { MOCK_NOTIFICATIONS } from '../../data';

export default function ProfileScreen({ navigation }) {
  const { user, role, logout } = useAuth();

  const roleLabel = getRoleDisplayLabel(role);
  const unreadCount = (MOCK_NOTIFICATIONS[role] || []).filter(
    (n) => n.unread
  ).length;

  const accountStatus = user?.status || 'Active';

  return (
    <ScreenContainer
      header={
        <AppHeader
          title="My Profile"
          subtitle="Authenticated Account"
          notificationCount={unreadCount}
          onNotificationPress={() => navigation.navigate('Notifications')}
        />
      }
    >
      {/* Authenticated User Card */}
      <View style={styles.profileCard}>
        <ProfileAvatar
          name={user?.name || 'ProConstruct User'}
          avatarUrl={user?.avatar}
          size={72}
          backgroundColor={colors.primary}
          textColor={colors.secondary}
          borderColor={colors.secondary}
        />
        <Text style={styles.name}>{user?.name || 'User'}</Text>
        <Text style={styles.designation}>
          {user?.employee_type_name || roleLabel}
        </Text>

        <View style={styles.badgesRow}>
          <StatusBadge label={roleLabel} tone="success" />
          <StatusBadge status={accountStatus} />
        </View>

        <View style={styles.metaBox}>
          <View style={styles.metaRow}>
            <Ionicons name="mail-outline" size={16} color={colors.primary} />
            <Text style={styles.metaText}>{user?.email || 'Not provided'}</Text>
          </View>

          <View style={styles.metaRow}>
            <Ionicons name="call-outline" size={16} color={colors.primary} />
            <Text style={styles.metaText}>
              {user?.phone ? user.phone : 'Phone not on file'}
            </Text>
          </View>

          {user?.employee_code ? (
            <View style={styles.metaRow}>
              <Ionicons
                name="id-card-outline"
                size={16}
                color={colors.secondaryDark}
              />
              <Text style={styles.metaText}>
                Employee ID: {user.employee_code}
              </Text>
            </View>
          ) : null}

          {user?.assigned_site_name ? (
            <View style={styles.metaRow}>
              <Ionicons
                name="business-outline"
                size={16}
                color={colors.secondaryDark}
              />
              <Text style={styles.metaText}>
                Assigned Site: {user.assigned_site_name}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Session & Account Controls */}
      <View style={styles.section}>
        <SectionHeader
          title="Session & Security"
          subtitle="Authenticated with ProConstruct backend"
        />
        <View style={styles.controlsCard}>
          <Text style={styles.noteText}>
            Your session is secured with a JWT stored on-device. Profile editing
            will be enabled in a future stage.
          </Text>

          <PrimaryButton
            title="Sign Out"
            iconName="log-out-outline"
            onPress={() => logout('')}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  name: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  designation: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  metaBox: {
    width: '100%',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs + 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  metaText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  section: {
    marginTop: spacing.lg,
  },
  controlsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  noteText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.sm,
    marginBottom: spacing.md,
  },
});
