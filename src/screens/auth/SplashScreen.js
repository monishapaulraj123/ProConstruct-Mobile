import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';

export default function SplashScreen({
  statusText = 'Restoring your session...',
}) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor={colors.primary} />

      <View style={styles.centerContent}>
        {/* Construction Crest Brand Mark */}
        <View style={styles.crestOuter}>
          <View style={styles.crestInner}>
            <Ionicons name="business" size={44} color={colors.secondary} />
          </View>
        </View>

        <Text style={styles.brandTitle}>ProConstruct</Text>

        <View style={styles.accentDividerRow}>
          <View style={styles.accentLine} />
          <Ionicons name="construct" size={14} color={colors.secondary} />
          <View style={styles.accentLine} />
        </View>

        <Text style={styles.tagline}>
          Construction Project & Site Management
        </Text>
      </View>

      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.secondary} />
        <Text style={styles.loadingText}>{statusText}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crestOuter: {
    width: 104,
    height: 104,
    borderRadius: 28,
    backgroundColor: colors.primaryDark,
    borderWidth: 2,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  crestInner: {
    width: 84,
    height: 84,
    borderRadius: 22,
    backgroundColor: 'rgba(212, 176, 106, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: typography.weights.extrabold,
    color: colors.white,
    letterSpacing: 0.4,
  },
  accentDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.sm + 2,
  },
  accentLine: {
    width: 44,
    height: 1.5,
    backgroundColor: colors.secondary,
    borderRadius: radius.pill,
  },
  tagline: {
    fontSize: typography.sizes.md,
    color: colors.secondaryLight,
    fontWeight: typography.weights.medium,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  loadingText: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: spacing.xxs,
  },
});
