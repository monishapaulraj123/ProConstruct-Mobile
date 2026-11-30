import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  StatusBadge,
  EmptyState,
} from '../../components';
import { MOCK_NOTIFICATIONS } from '../../data';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel } from '../../utils/roleUtils';

export default function NotificationsScreen({ navigation }) {
  const { role } = useAuth();
  const [filter, setFilter] = useState('All');

  const items = MOCK_NOTIFICATIONS[role] || [];
  const displayed =
    filter === 'Unread' ? items.filter((n) => n.unread) : items;

  return (
    <ScreenContainer
      scrollable={false}
      header={
        <AppHeader
          title="Notifications"
          subtitle={`${getRoleDisplayLabel(role)} · Preview alerts (Stage 4+)`}
          showBack
          onBackPress={() => navigation.goBack()}
        />
      }
    >
      <FlatList
        data={displayed}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.filterRow}>
            {['All', 'Unread'].map((tab) => {
              const active = filter === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setFilter(tab)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      active && styles.filterTextActive,
                    ]}
                  >
                    {tab}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, item.unread && styles.cardUnread]}>
            <View style={styles.iconCircle}>
              <Ionicons
                name={item.unread ? 'notifications' : 'notifications-outline'}
                size={19}
                color={colors.primary}
              />
            </View>
            <View style={styles.body}>
              <View style={styles.topRow}>
                <Text style={styles.title}>{item.title}</Text>
                {item.unread ? <StatusBadge label="New" tone="gold" /> : null}
              </View>
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.meta}>
                {item.category} · {item.time}
              </Text>
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <EmptyState
            iconName="notifications-off-outline"
            title="No Notifications"
            description="You have no unread alerts in this preview view."
            actionLabel={filter === 'Unread' ? 'Show All' : undefined}
            onActionPress={
              filter === 'Unread' ? () => setFilter('All') : undefined
            }
          />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: colors.white,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
    ...shadows.card,
  },
  cardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: colors.secondary,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  title: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  message: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: typography.lineHeights.sm,
  },
  meta: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 6,
  },
  separator: {
    height: spacing.sm,
  },
});
