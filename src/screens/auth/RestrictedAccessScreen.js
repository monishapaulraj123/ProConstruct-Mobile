import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  PrimaryButton,
  StatusBadge,
} from '../../components';
import { useAuth } from '../../context/AuthContext';

/**
 * Shown when the authenticated backend user has a missing or unsupported mobile role.
 * Never grants access to another role's dashboard.
 */
export default function RestrictedAccessScreen() {
  const { user, rawRole, logout } = useAuth();

  return (
    <ScreenContainer
      header={
        <AppHeader
          title="ProConstruct"
          subtitle="Account Access Restricted"
        />
      }
    >
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="shield-outline" size={34} color={colors.error} />
        </View>

        <StatusBadge label="Unsupported Role" tone="error" />

        <Text style={styles.title}>Access Not Available</Text>
        <Text style={styles.description}>
          Your account is authenticated, but its assigned role{' '}
          <Text style={styles.bold}>
            {rawRole ? `"${rawRole}"` : '(missing)'}
          </Text>{' '}
          is not supported in the ProConstruct mobile app.
        </Text>

        {user?.email ? (
          <View style={styles.accountBox}>
            <Text style={styles.accountLabel}>Signed in account</Text>
            <Text style={styles.accountValue}>{user.email}</Text>
          </View>
        ) : null}

        <Text style={styles.helperText}>
          Please contact your system administrator to assign a supported role
          (Admin, Supervisor, Worker, or Client).
        </Text>

        <PrimaryButton
          title="Sign Out"
          iconName="log-out-outline"
          onPress={() => logout('')}
          style={styles.logoutBtn}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginTop: spacing.lg,
    ...shadows.card,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  description: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.lineHeights.md,
    marginTop: spacing.xs + 2,
  },
  bold: {
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  accountBox: {
    width: '100%',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm + 2,
    marginTop: spacing.md,
    alignItems: 'center',
  },
  accountLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  accountValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
    marginTop: 2,
  },
  helperText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 18,
  },
  logoutBtn: {
    width: '100%',
    marginTop: spacing.lg,
  },
});
