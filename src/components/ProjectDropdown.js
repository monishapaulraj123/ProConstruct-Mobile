import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../theme';

export default function ProjectDropdown({
  label,
  placeholder = 'Select an option',
  value = null,
  selectedLabel = '',
  options = [],
  onSelect,
  loading = false,
  error = '',
  validationError = '',
  onRetry,
  clearable = true,
  searchable = true,
  emptyMessage = 'No options available.',
  helperText = '',
  disabled = false,
  leftIconName = 'chevron-down-circle-outline',
  style,
}) {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedOption = useMemo(() => {
    if (value === null || value === undefined || value === '') return null;
    return (
      options.find(
        (opt) => String(opt.id ?? opt.value) === String(value)
      ) || null
    );
  }, [options, value]);

  const displayText = selectedOption?.label || selectedLabel || '';
  const hasSelection = Boolean(displayText);

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const text = `${opt.label || ''} ${opt.subtitle || ''}`.toLowerCase();
      return text.includes(q);
    });
  }, [options, searchQuery]);

  const closeModal = () => {
    setModalVisible(false);
    setSearchQuery('');
  };

  const handleSelectOption = (option) => {
    if (onSelect) {
      onSelect(option);
    }
    closeModal();
  };

  const hasFieldError = Boolean(validationError);

  return (
    <View style={[styles.container, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TouchableOpacity
        activeOpacity={0.8}
        disabled={disabled}
        onPress={() => setModalVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={label || placeholder}
        style={[
          styles.trigger,
          hasFieldError && styles.triggerError,
          disabled && styles.triggerDisabled,
        ]}
      >
        <Ionicons
          name={leftIconName}
          size={18}
          color={hasFieldError ? colors.error : colors.secondaryDark}
          style={styles.leftIcon}
        />

        <Text
          numberOfLines={1}
          style={[
            styles.triggerText,
            !hasSelection && styles.placeholderText,
          ]}
        >
          {loading && !hasSelection
            ? 'Loading options...'
            : hasSelection
              ? displayText
              : placeholder}
        </Text>

        {loading ? (
          <ActivityIndicator
            size="small"
            color={colors.primary}
            style={styles.rightAccessory}
          />
        ) : null}

        {clearable && hasSelection && !disabled ? (
          <TouchableOpacity
            onPress={() => onSelect && onSelect(null)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label || 'selection'}`}
            style={styles.clearBtn}
          >
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}

        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </TouchableOpacity>

      {hasFieldError ? (
        <Text style={styles.errorText}>{validationError}</Text>
      ) : error ? (
        <View style={styles.loadErrorRow}>
          <Text style={styles.loadErrorText}>{error}</Text>
          {onRetry ? (
            <TouchableOpacity onPress={onRetry} hitSlop={6}>
              <Text style={styles.retryLink}>Retry</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeModal} />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {label || 'Select Option'}
              </Text>
              <TouchableOpacity
                onPress={closeModal}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close selector"
              >
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {searchable ? (
              <View style={styles.searchBox}>
                <Ionicons
                  name="search-outline"
                  size={17}
                  color={colors.textMuted}
                />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search..."
                  placeholderTextColor={colors.textSubtle}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.searchInput}
                />
                {searchQuery ? (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons
                      name="close-circle"
                      size={17}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : null}

            {loading ? (
              <View style={styles.stateBox}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.stateText}>Loading options...</Text>
              </View>
            ) : error && options.length === 0 ? (
              <View style={styles.stateBox}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={28}
                  color={colors.error}
                />
                <Text style={styles.stateErrorText}>{error}</Text>
                {onRetry ? (
                  <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
                    <Ionicons
                      name="refresh-outline"
                      size={16}
                      color={colors.primary}
                    />
                    <Text style={styles.retryBtnText}>Retry</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : filteredOptions.length === 0 ? (
              <View style={styles.stateBox}>
                <Ionicons
                  name="albums-outline"
                  size={28}
                  color={colors.textSubtle}
                />
                <Text style={styles.stateText}>
                  {searchQuery ? 'No matching options found.' : emptyMessage}
                </Text>
                {onRetry && !searchQuery ? (
                  <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
                    <Ionicons
                      name="refresh-outline"
                      size={16}
                      color={colors.primary}
                    />
                    <Text style={styles.retryBtnText}>Refresh List</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : (
              <FlatList
                data={filteredOptions}
                keyExtractor={(item, idx) =>
                  String(item.id ?? item.value ?? idx)
                }
                keyboardShouldPersistTaps="handled"
                style={styles.optionsList}
                renderItem={({ item }) => {
                  const itemKey = item.id ?? item.value;
                  const isSelected =
                    value !== null &&
                    value !== undefined &&
                    value !== '' &&
                    String(itemKey) === String(value);

                  return (
                    <TouchableOpacity
                      style={[
                        styles.optionRow,
                        isSelected && styles.optionRowSelected,
                      ]}
                      onPress={() => handleSelectOption(item)}
                      activeOpacity={0.75}
                    >
                      <View style={styles.optionTextCol}>
                        <Text
                          style={[
                            styles.optionLabel,
                            isSelected && styles.optionLabelSelected,
                          ]}
                        >
                          {item.label}
                        </Text>
                        {item.subtitle ? (
                          <Text style={styles.optionSubtitle}>
                            {item.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      {isSelected ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color={colors.primary}
                        />
                      ) : null}
                    </TouchableOpacity>
                  );
                }}
              />
            )}

            {clearable && hasSelection ? (
              <TouchableOpacity
                style={styles.clearSelectionFooter}
                onPress={() => handleSelectOption(null)}
              >
                <Ionicons
                  name="trash-outline"
                  size={16}
                  color={colors.error}
                />
                <Text style={styles.clearSelectionText}>Clear Selection</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  triggerError: {
    borderColor: colors.error,
    backgroundColor: '#FFF9F8',
  },
  triggerDisabled: {
    backgroundColor: colors.neutralLight,
    opacity: 0.72,
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  triggerText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    paddingVertical: 10,
  },
  placeholderText: {
    color: colors.textSubtle,
  },
  rightAccessory: {
    marginRight: spacing.xs,
  },
  clearBtn: {
    padding: 4,
    marginRight: 4,
  },
  errorText: {
    fontSize: typography.sizes.sm,
    color: colors.error,
    marginTop: 5,
    fontWeight: typography.weights.semibold,
  },
  loadErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
    gap: spacing.sm,
  },
  loadErrorText: {
    fontSize: typography.sizes.sm,
    color: colors.warningDark,
    flex: 1,
  },
  retryLink: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  helperText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: 5,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: '78%',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    overflow: 'hidden',
    ...shadows.elevated,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.backgroundSecondary,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
    minHeight: 42,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.background,
    gap: spacing.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    paddingVertical: 8,
  },
  optionsList: {
    maxHeight: 340,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  optionRowSelected: {
    backgroundColor: colors.primaryTint,
  },
  optionTextCol: {
    flex: 1,
    marginRight: spacing.sm,
  },
  optionLabel: {
    fontSize: typography.sizes.base,
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
  },
  optionLabelSelected: {
    color: colors.primaryDark,
    fontWeight: typography.weights.bold,
  },
  optionSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  stateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  stateText: {
    fontSize: typography.sizes.md,
    color: colors.textMuted,
    textAlign: 'center',
  },
  stateErrorText: {
    fontSize: typography.sizes.md,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    marginTop: spacing.xs,
  },
  retryBtnText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  clearSelectionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  clearSelectionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.error,
  },
});
