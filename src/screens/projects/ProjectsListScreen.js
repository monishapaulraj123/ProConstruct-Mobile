import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  CustomTextInput,
  ProjectCard,
  EmptyState,
} from '../../components';
import { MOCK_PROJECTS, MOCK_NOTIFICATIONS } from '../../data';
import { useAuth } from '../../context/AuthContext';

const STATUS_FILTERS = ['All', 'In Progress', 'Near Completion', 'Planning', 'Completed'];

export default function ProjectsListScreen({ navigation }) {
  const { role } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const unreadCount = (MOCK_NOTIFICATIONS[role] || []).filter(
    (n) => n.unread
  ).length;

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MOCK_PROJECTS.filter((p) => {
      const matchesStatus =
        statusFilter === 'All' || p.status === statusFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [search, statusFilter]);

  return (
    <ScreenContainer
      scrollable={false}
      header={
        <AppHeader
          title="Projects"
          subtitle={`${filteredProjects.length} construction projects (mock data)`}
          notificationCount={unreadCount}
          onNotificationPress={() => navigation.navigate('Notifications')}
        />
      }
    >
      <FlatList
        data={filteredProjects}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.filterHeader}>
            <CustomTextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search by project name, code or city..."
              leftIconName="search-outline"
              style={styles.searchInput}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {STATUS_FILTERS.map((status) => {
                const active = statusFilter === status;
                return (
                  <TouchableOpacity
                    key={status}
                    activeOpacity={0.75}
                    onPress={() => setStatusFilter(status)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {status}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onPress={() =>
              navigation.navigate('ProjectDetail', { project: item })
            }
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <EmptyState
            iconName="business-outline"
            title="No Projects Match"
            description="Adjust your search query or status filter to view projects."
            actionLabel="Reset Filters"
            onActionPress={() => {
              setSearch('');
              setStatusFilter('All');
            }}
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
  filterHeader: {
    marginBottom: spacing.md,
  },
  searchInput: {
    marginBottom: spacing.xs,
  },
  chipsRow: {
    gap: spacing.xs,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  separator: {
    height: spacing.sm + 2,
  },
});
