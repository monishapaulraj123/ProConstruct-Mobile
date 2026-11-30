import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';
import {
  ScreenContainer,
  WelcomeHeader,
  DashboardStatCard,
  SectionHeader,
  ProjectCard,
  QuickActionButton,
  EmptyState,
  SecondaryButton,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel, SUPPORTED_ROLES } from '../../utils/roleUtils';
import { dashboardService } from '../../services';

function formatMetric(value) {
  return value === null || value === undefined ? '—' : String(value);
}

export default function AdminDashboardScreen({ navigation }) {
  const { user, role } = useAuth();
  const isAdmin = role === SUPPORTED_ROLES.ADMIN;

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const inFlightRef = useRef(false);

  const loadDashboard = useCallback(
    async ({ isRefresh = false, shouldCommit = () => true } = {}) => {
      if (!isAdmin) {
        if (shouldCommit()) {
          setLoading(false);
          setRefreshing(false);
          setErrorMessage('Admin role is required to view global statistics.');
        }
        return;
      }

      if (inFlightRef.current) return;
      inFlightRef.current = true;

      if (isRefresh && shouldCommit()) {
        setRefreshing(true);
      }

      try {
        const result = await dashboardService.getAdminDashboardStats();
        if (!shouldCommit()) return;
        setDashboardData(result);
        setErrorMessage('');
      } catch (error) {
        if (!shouldCommit()) return;
        setErrorMessage(
          error?.message || 'Unable to load dashboard statistics.'
        );
      } finally {
        inFlightRef.current = false;
        if (shouldCommit()) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [isAdmin]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      loadDashboard({ shouldCommit: () => active });
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadDashboard]);

  const handleRetry = () => {
    setLoading(true);
    setErrorMessage('');
    loadDashboard();
  };

  const handleRefresh = () => {
    loadDashboard({ isRefresh: true });
  };

  const stats = dashboardData?.stats;
  const recentProjects = dashboardData?.recentProjects || [];
  const totalRequests =
    stats?.totalBuyRequests !== null &&
    stats?.totalBuyRequests !== undefined &&
    stats?.totalSellRequests !== null &&
    stats?.totalSellRequests !== undefined
      ? stats.totalBuyRequests + stats.totalSellRequests
      : null;

  return (
    <ScreenContainer
      loading={loading && !dashboardData}
      loadingText="Loading Admin dashboard..."
      error={!dashboardData && errorMessage ? errorMessage : ''}
      onRetry={handleRetry}
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      <WelcomeHeader
        greeting="Operations Overview,"
        userName={user?.name || 'Administrator'}
        roleLabel={getRoleDisplayLabel(role)}
        contextSubtitle={user?.email || 'ProConstruct Operations'}
        avatarUrl={user?.avatar}
        onNotificationPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      {dashboardData && errorMessage ? (
        <View style={styles.refreshErrorBanner}>
          <Ionicons name="alert-circle" size={18} color={colors.error} />
          <Text style={styles.refreshErrorText}>{errorMessage}</Text>
          <TouchableOpacity onPress={handleRefresh} hitSlop={6}>
            <Text style={styles.refreshRetryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Executive Summary KPIs from GET /api/dashboard/stats */}
      <View style={styles.section}>
        <SectionHeader
          title="Portfolio Summary"
          subtitle="Live totals from Construction-PMS backend"
          actionLabel="Refresh"
          onActionPress={handleRefresh}
        />
        <View style={styles.gridRow}>
          <DashboardStatCard
            label="Total Projects"
            value={formatMetric(stats?.totalProjects)}
            subtitle="All Projects"
            iconName="folder-open-outline"
            tone="primary"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Projects')}
          />
          <DashboardStatCard
            label="Active Projects"
            value={formatMetric(stats?.activeProjects)}
            subtitle="In Execution"
            iconName="construct-outline"
            tone="gold"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Projects')}
          />
        </View>

        <View style={[styles.gridRow, styles.gridRowGapTop]}>
          <DashboardStatCard
            label="Total Clients"
            value={formatMetric(stats?.totalClients)}
            subtitle="Registered"
            iconName="people-outline"
            tone="success"
            style={styles.gridItem}
          />
          <DashboardStatCard
            label="Catalog Items"
            value={formatMetric(stats?.totalItems)}
            subtitle={
              stats?.totalSuppliers !== null && stats?.totalSuppliers !== undefined
                ? `${stats.totalSuppliers} Suppliers`
                : 'Materials'
            }
            iconName="cube-outline"
            tone="primary"
            style={styles.gridItem}
            onPress={() => navigation.navigate('Inventory')}
          />
        </View>

        <View style={[styles.highlightCard, styles.gridRowGapTop]}>
          <View style={styles.highlightLeft}>
            <View style={styles.highlightIcon}>
              <Ionicons
                name="business-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.highlightTextWrap}>
              <Text style={styles.highlightTitle}>
                Real Estate & Requests Overview
              </Text>
              <Text style={styles.highlightSub}>
                {formatMetric(stats?.totalProperties)} Properties ·{' '}
                {formatMetric(totalRequests)} Requests ·{' '}
                {formatMetric(stats?.totalTransactions)} Transactions
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.stackGap}>
          <QuickActionButton
            title="Browse All Projects"
            subtitle="Search and inspect live project records"
            iconName="business-outline"
            onPress={() => navigation.navigate('Projects')}
          />
          <QuickActionButton
            title="Workforce & Attendance"
            subtitle="Scheduled for upcoming integration stage"
            iconName="people-outline"
            tone="gold"
            onPress={() => navigation.navigate('Workforce')}
          />
          <QuickActionButton
            title="Materials & Inventory"
            subtitle="Scheduled for upcoming integration stage"
            iconName="cube-outline"
            onPress={() => navigation.navigate('Inventory')}
          />
        </View>
      </View>

      {/* Recent Projects from GET /api/dashboard/stats */}
      <View style={styles.section}>
        <SectionHeader
          title="Recent Projects"
          subtitle="Latest records returned by backend"
          actionLabel="View All"
          onActionPress={() => navigation.navigate('Projects')}
        />
        {recentProjects.length === 0 ? (
          <EmptyState
            iconName="business-outline"
            title="No Recent Projects"
            description="No projects were returned from the server."
            actionLabel="Browse Projects"
            onActionPress={() => navigation.navigate('Projects')}
          />
        ) : (
          <View style={styles.stackGap}>
            {recentProjects.map((project) => (
              <ProjectCard
                key={String(project.id ?? project.code)}
                project={project}
                onPress={() =>
                  navigation.navigate('ProjectDetail', {
                    projectId: project.id,
                  })
                }
              />
            ))}
            <SecondaryButton
              title="View Full Project Directory"
              iconName="arrow-forward-outline"
              onPress={() => navigation.navigate('Projects')}
            />
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.lg,
  },
  refreshErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: colors.errorBright,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  refreshErrorText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    color: colors.error,
    fontWeight: typography.weights.medium,
  },
  refreshRetryText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    textDecorationLine: 'underline',
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  gridRowGapTop: {
    marginTop: spacing.sm,
  },
  gridItem: {
    flex: 1,
  },
  highlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.secondarySoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.secondary,
    padding: spacing.sm + 2,
    gap: spacing.sm,
  },
  highlightLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  highlightIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightTextWrap: {
    flex: 1,
  },
  highlightTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
  },
  highlightSub: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  stackGap: {
    gap: spacing.sm,
  },
});

