import React from 'react';
import {
  View,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Text,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, spacing, typography } from '../theme';
import EmptyState from './EmptyState';

export default function ScreenContainer({
  children,
  scrollable = true,
  loading = false,
  loadingText = 'Loading ProConstruct view...',
  refreshing = false,
  onRefresh,
  error = '',
  onRetry,
  header,
  topBanner,
  contentContainerStyle,
  backgroundColor = colors.background,
  edges = ['top', 'left', 'right'],
}) {
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]} edges={edges}>
      <StatusBar style="dark" backgroundColor={backgroundColor} />
      {topBanner}
      {header}

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{loadingText}</Text>
        </View>
      ) : error ? (
        <View style={styles.errorWrap}>
          <EmptyState
            iconName="alert-circle-outline"
            title="Unable to Load Screen"
            description={error}
            actionLabel={onRetry ? 'Retry' : undefined}
            onActionPress={onRetry}
          />
        </View>
      ) : scrollable ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS === 'web' && styles.webContentConstrain,
            contentContainerStyle,
          ]}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            ) : undefined
          }
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.flex,
            Platform.OS === 'web' && styles.webContentConstrain,
            contentContainerStyle,
          ]}
        >
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  webContentConstrain: {
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    fontWeight: typography.weights.medium,
  },
  errorWrap: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
  },
});
