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

export default function WorkerDashboardScreen({ navigation }) {
  const { user, role } = useAuth();

  return (
    <ScreenContainer>
      <WelcomeHeader
        greeting="Welcome,"
        userName={user?.name || 'Field Worker'}
        roleLabel={getRoleDisplayLabel(role)}
        contextSubtitle={
          user?.assigned_site_name || user?.email || 'Field Worker Portal'
        }
        avatarUrl={user?.avatar}
        onNotificationPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      {/* Honest Stage 3 Data Availability Notice */}
      <View style={styles.section}>
        <SectionHeader
          title="Work & Attendance Status"
          subtitle="Live API integration schedule"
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
                Worker Data Integration Scheduled for Later Stage
              </Text>
              <StatusBadge label="Not Connected in Stage 3" tone="gold" />
            </View>
          </View>

          <Text style={styles.noticeBody}>
            Worker task assignments and GPS site attendance APIs are not part of
            Stage 3. Global Admin statistics and project listings are withheld
            from worker accounts to protect role boundaries.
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

      {/* Worker Navigation Modules */}
      <View style={styles.section}>
        <SectionHeader title="Worker Modules" />
        <View style={styles.stackGap}>
          <QuickActionButton
            title="My Assigned Work"
            subtitle="Scheduled for upcoming integration stage"
            iconName="hammer-outline"
            onPress={() => navigation.navigate('MyWork')}
          />
          <QuickActionButton
            title="Site Attendance"
            subtitle="GPS check-in & shift history (Stage 4+)"
            iconName="location-outline"
            tone="gold"
            onPress={() => navigation.navigate('Attendance')}
          />
          <QuickActionButton
            title="Site Announcements"
            subtitle="Safety briefings & updates (Stage 4+)"
            iconName="megaphone-outline"
            onPress={() => navigation.navigate('Updates')}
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
