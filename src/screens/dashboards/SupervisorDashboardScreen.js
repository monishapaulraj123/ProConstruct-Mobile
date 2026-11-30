import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  WelcomeHeader,
  SectionHeader,
  QuickActionButton,
  StatusBadge,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel } from '../../utils/roleUtils';

export default function SupervisorDashboardScreen({ navigation }) {
  const { user, role } = useAuth();

  return (
    <ScreenContainer>
      <WelcomeHeader
        greeting="Site Operations,"
        userName={user?.name || 'Site Supervisor'}
        roleLabel={getRoleDisplayLabel(role)}
        contextSubtitle={
          user?.assigned_site_name || user?.email || 'Site Supervisor Portal'
        }
        avatarUrl={user?.avatar}
        onNotificationPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      {/* Honest Role-Scoped API Availability Notice */}
      <View style={styles.section}>
        <SectionHeader
          title="Site Operations & Assigned Projects"
          subtitle="Role-scoped API integration status"
        />
        <View style={styles.noticeCard}>
          <View style={styles.noticeTop}>
            <View style={styles.iconWrap}>
              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={styles.noticeHeadText}>
              <Text style={styles.noticeTitle}>
                Supervisor Endpoints Not Connected in Stage 3
              </Text>
              <StatusBadge label="Role Safeguard Active" tone="gold" />
            </View>
          </View>

          <Text style={styles.noticeBody}>
            Stage 3 integrates global Admin statistics and projects. Because the
            current backend /api/projects and /api/dashboard/stats endpoints do
            not filter or enforce ownership by supervisor ID, global records are
            not shown here as your assigned sites.
          </Text>

          {user?.assigned_site_name ? (
            <View style={styles.siteInfoChip}>
              <Ionicons
                name="location-outline"
                size={15}
                color={colors.primaryDark}
              />
              <Text style={styles.siteInfoText}>
                Assigned Site (from profile): {user.assigned_site_name}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Supervisor Navigation Shortcuts */}
      <View style={styles.section}>
        <SectionHeader title="Supervisor Modules" />
        <View style={styles.stackGap}>
          <QuickActionButton
            title="Site Operations"
            subtitle="Stage 4+ site logs and progress tracking"
            iconName="construct-outline"
            onPress={() => navigation.navigate('Site')}
          />
          <QuickActionButton
            title="Site Attendance"
            subtitle="Stage 4+ crew check-ins and attendance review"
            iconName="calendar-outline"
            tone="gold"
            onPress={() => navigation.navigate('Attendance')}
          />
          <QuickActionButton
            title="Site Materials"
            subtitle="Stage 4+ site requisitions and stock"
            iconName="cube-outline"
            onPress={() => navigation.navigate('Materials')}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.lg,
  },
  noticeCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  noticeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeHeadText: {
    flex: 1,
    gap: 4,
  },
  noticeTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  noticeBody: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.md,
  },
  siteInfoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm + 2,
    backgroundColor: colors.surfaceTint,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderRadius: radius.sm,
  },
  siteInfoText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textAccent,
  },
  stackGap: {
    gap: spacing.sm,
  },
});
