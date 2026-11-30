import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import {
  ScreenContainer,
  AppHeader,
  CustomTextInput,
  ProjectCard,
  EmptyState,
} from '../../components';
import { projectService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_ROLES } from '../../utils/roleUtils';

// Backend GET /api/projects supports `status` on the boolean/tinyint `p.status` column (1 = Active, 0 = Inactive)
const RECORD_STATUS_FILTERS = [
  { key: 'all', label: 'All Projects', paramValue: '' },
  { key: 'active', label: 'Active', paramValue: '1' },
  { key: 'inactive', label: 'Inactive', paramValue: '0' },
];

export default function ProjectsListScreen({ navigation }) {
  const { role } = useAuth();
  const isAdmin = role === SUPPORTED_ROLES.ADMIN;
  const isSupervisor = role === SUPPORTED_ROLES.SUPERVISOR;
  const canViewProjects = isAdmin || isSupervisor;

  const [projects, setProjects] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const requestSeqRef = useRef(0);
  const didMountFocusRef = useRef(false);

  // Debounce backend search requests to avoid firing on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchProjects = useCallback(
    async ({
      searchTerm = debouncedSearch,
      filterKey = statusFilter,
      isRefresh = false,
      shouldCommit = () => true,
    } = {}) => {
      if (!canViewProjects) {
        if (shouldCommit()) {
          setProjects([]);
          setLoading(false);
          setRefreshing(false);
        }
        return;
      }

      const seq = ++requestSeqRef.current;
      const selectedFilter = RECORD_STATUS_FILTERS.find(
        (f) => f.key === filterKey
      );

      if (isRefresh && shouldCommit()) {
        setRefreshing(true);
      }

      try {
        const items = isSupervisor
          ? await projectService.getSupervisorProjects({
              search: searchTerm,
            })
          : await projectService.getProjects({
              search: searchTerm,
              status: selectedFilter?.paramValue || '',
            });

        if (!shouldCommit() || seq !== requestSeqRef.current) return;
        setProjects(items);
        setErrorMessage('');
      } catch (error) {
        if (!shouldCommit() || seq !== requestSeqRef.current) return;
        setErrorMessage(
          error?.message ||
            (isSupervisor
              ? 'Unable to load your assigned projects from the server.'
              : 'Unable to load projects from the server.')
        );
      } finally {
        if (shouldCommit() && seq === requestSeqRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [canViewProjects, isSupervisor, debouncedSearch, statusFilter]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      fetchProjects({
        searchTerm: debouncedSearch,
        filterKey: statusFilter,
        shouldCommit: () => active,
      });
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchProjects, debouncedSearch, statusFilter]);

  useFocusEffect(
    useCallback(() => {
      if (!didMountFocusRef.current) {
        didMountFocusRef.current = true;
        return undefined;
      }
      let active = true;
      fetchProjects({
        searchTerm: debouncedSearch,
        filterKey: statusFilter,
        shouldCommit: () => active,
      });
      return () => {
        active = false;
      };
    }, [fetchProjects, debouncedSearch, statusFilter])
  );

  const handleSelectFilter = (filterKey) => {
    if (filterKey === statusFilter) return;
    setLoading(true);
    setStatusFilter(filterKey);
  };

  const handleSearchChange = (text) => {
    setSearchInput(text);
    if (!loading && projects.length === 0) {
      setErrorMessage('');
    }
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('all');
    setLoading(true);
  };

  const handleSubmitSearch = () => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) {
      setLoading(true);
      fetchProjects({ searchTerm: trimmed, filterKey: statusFilter });
    } else {
      setLoading(true);
      setDebouncedSearch(trimmed);
    }
  };

  if (!canViewProjects) {
    return (
      <ScreenContainer
        header={
          <AppHeader
            title="Projects"
            subtitle="Role Access Restricted"
            onNotificationPress={() => navigation.navigate('Notifications')}
          />
        }
      >
        <EmptyState
          iconName="lock-closed-outline"
          title="Role-Specific Project API Required"
          description="Project workspace access is restricted to Admin and assigned Site Supervisor accounts."
          actionLabel="Return to Home"
          onActionPress={() => navigation.navigate('Home')}
        />
      </ScreenContainer>
    );
  }

  const hasActiveSearchOrFilter =
    debouncedSearch.length > 0 || (isAdmin && statusFilter !== 'all');

  return (
    <ScreenContainer
      scrollable={false}
      header={
        <AppHeader
          title={isSupervisor ? 'Assigned Projects' : 'Projects'}
          subtitle={
            loading
              ? isSupervisor
                ? 'Loading assigned projects...'
                : 'Loading projects...'
              : isSupervisor
                ? `${projects.length} assigned project${projects.length === 1 ? '' : 's'}`
                : `${projects.length} project${projects.length === 1 ? '' : 's'}`
          }
          rightElement={
            isAdmin ? (
              <TouchableOpacity
                onPress={() => navigation.navigate('CreateProject')}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Add Project"
                style={styles.headerAddBtn}
              >
                <Ionicons name="add" size={17} color={colors.white} />
                <Text style={styles.headerAddText}>Add</Text>
              </TouchableOpacity>
            ) : null
          }
          onNotificationPress={() => navigation.navigate('Notifications')}
        />
      }
    >
      <FlatList
        data={projects}
        keyExtractor={(item, index) => String(item.id ?? item.code ?? index)}
        contentContainerStyle={[
          styles.listContent,
          isSupervisor && styles.supervisorListContent,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshing={refreshing}
        onRefresh={() => fetchProjects({ isRefresh: true })}
        ListHeaderComponent={
          <View style={styles.filterHeader}>
            <CustomTextInput
              value={searchInput}
              onChangeText={handleSearchChange}
              onClear={() => {
                setSearchInput('');
                setDebouncedSearch('');
                setLoading(true);
              }}
              clearable
              placeholder={
                isSupervisor
                  ? 'Search assigned projects by name or code...'
                  : 'Search by project name, code, client or location...'
              }
              leftIconName="search-outline"
              returnKeyType="search"
              onSubmitEditing={handleSubmitSearch}
              style={styles.searchInput}
            />

            {isAdmin ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                {RECORD_STATUS_FILTERS.map((filterItem) => {
                  const active = statusFilter === filterItem.key;
                  return (
                    <TouchableOpacity
                      key={filterItem.key}
                      activeOpacity={0.75}
                      onPress={() => handleSelectFilter(filterItem.key)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text
                        style={[styles.chipText, active && styles.chipTextActive]}
                      >
                        {filterItem.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : null}

            {errorMessage && projects.length > 0 ? (
              <View style={styles.inlineError}>
                <Ionicons name="alert-circle" size={16} color={colors.error} />
                <Text style={styles.inlineErrorText}>{errorMessage}</Text>
                <TouchableOpacity
                  onPress={() => fetchProjects({ isRefresh: true })}
                >
                  <Text style={styles.retryLink}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            hideFinancials={isSupervisor}
            onPress={() =>
              navigation.navigate('ProjectDetail', {
                projectId: item.id,
              })
            }
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>
                {isSupervisor
                  ? 'Fetching assigned projects...'
                  : 'Fetching projects...'}
              </Text>
            </View>
          ) : errorMessage ? (
            <EmptyState
              iconName="alert-circle-outline"
              title={
                isSupervisor
                  ? 'Failed to Load Assigned Projects'
                  : 'Failed to Load Projects'
              }
              description={errorMessage}
              actionLabel="Retry"
              onActionPress={() => {
                setLoading(true);
                setErrorMessage('');
                fetchProjects();
              }}
            />
          ) : (
            <EmptyState
              iconName="business-outline"
              title={
                hasActiveSearchOrFilter
                  ? 'No Matching Projects'
                  : isSupervisor
                    ? 'No Assigned Projects'
                    : 'No Projects Found'
              }
              description={
                hasActiveSearchOrFilter
                  ? 'No project records matched your search or filter.'
                  : isSupervisor
                    ? 'You do not have any projects assigned to your Supervisor account yet.'
                    : 'No projects have been created on the server yet.'
              }
              actionLabel={
                hasActiveSearchOrFilter ? 'Clear Search & Filters' : 'Refresh'
              }
              onActionPress={
                hasActiveSearchOrFilter
                  ? handleClearFilters
                  : () => fetchProjects({ isRefresh: true })
              }
            />
          )
        }
      />

      {isAdmin ? (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('CreateProject')}
          accessibilityRole="button"
          accessibilityLabel="Add New Project"
          style={styles.fab}
        >
          <Ionicons name="add" size={22} color={colors.secondary} />
          <Text style={styles.fabText}>Add Project</Text>
        </TouchableOpacity>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: spacing.md,
    paddingBottom: 92,
    flexGrow: 1,
  },
  supervisorListContent: {
    paddingBottom: spacing.xl,
  },
  headerAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  headerAddText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    ...shadows.elevated,
  },
  fabText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.white,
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
  inlineError: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorLight,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.errorBright,
    padding: spacing.xs + 2,
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    color: colors.error,
  },
  retryLink: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    textDecorationLine: 'underline',
  },
  separator: {
    height: spacing.sm + 2,
  },
  loadingBox: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
});
