import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../theme';
import { PREVIEW_ROLE_LIST } from '../data/mockPreviewProfiles';
import StatusBadge from './StatusBadge';

/**
 * STAGE 1 DEVELOPMENT-ONLY ROLE PREVIEW MODAL
 * Lets reviewers inspect Admin, Supervisor, Worker, and Client UI layouts
 * without backend authentication or fake sessions.
 */
export default function RolePreviewModal({
  visible,
  currentRole,
  onSelectRole,
  onClose,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <StatusBadge label="Stage 1 Dev Preview" tone="gold" />
              <Text style={styles.title}>Select UI Role Layout</Text>
              <Text style={styles.subtitle}>
                Visual inspection only. Does not authenticate or issue a token.
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close role preview modal"
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          >
            {PREVIEW_ROLE_LIST.map((profile) => {
              const isSelected = currentRole === profile.role;
              return (
                <TouchableOpacity
                  key={profile.role}
                  activeOpacity={0.8}
                  onPress={() => onSelectRole(profile.role)}
                  style={[
                    styles.roleCard,
                    isSelected && styles.roleCardSelected,
                  ]}
                >
                  <View
                    style={[
                      styles.iconWrap,
                      isSelected && styles.iconWrapSelected,
                    ]}
                  >
                    <Ionicons
                      name={profile.iconName}
                      size={22}
                      color={isSelected ? colors.secondary : colors.primary}
                    />
                  </View>

                  <View style={styles.roleInfo}>
                    <View style={styles.roleTitleRow}>
                      <Text style={styles.roleName}>{profile.roleLabel}</Text>
                      {isSelected ? (
                        <StatusBadge label="Active" tone="success" />
                      ) : null}
                    </View>
                    <Text style={styles.personaText}>
                      Preview Persona: {profile.displayName}
                    </Text>
                    <Text style={styles.roleDesc}>{profile.description}</Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={isSelected ? colors.primary : colors.textSubtle}
                  />
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.md,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    maxHeight: '84%',
    ...(Platform.OS === 'web'
      ? { maxWidth: 480, width: '100%', alignSelf: 'center' }
      : {}),
    borderWidth: 1,
    borderColor: colors.borderStrong,
    overflow: 'hidden',
    ...shadows.elevated,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.backgroundSecondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  headerTitleWrap: {
    flex: 1,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
    marginTop: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm + 2,
    gap: spacing.sm,
  },
  roleCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceTint,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSelected: {
    backgroundColor: colors.primary,
  },
  roleInfo: {
    flex: 1,
  },
  roleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  roleName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  personaText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.secondaryDark,
    marginTop: 2,
  },
  roleDesc: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 3,
    lineHeight: 16,
  },
});
