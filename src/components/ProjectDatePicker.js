import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { isValidCalendarDate } from '../utils/projectFormValidators';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatYmd(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getTodayYmd() {
  const now = new Date();
  return formatYmd(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseYmdParts(ymd) {
  if (!isValidCalendarDate(ymd)) {
    const now = new Date();
    return { year: now.getFullYear(), monthIndex: now.getMonth() };
  }
  const [y, m] = ymd.split('-').map(Number);
  return { year: y, monthIndex: m - 1 };
}

export default function ProjectDatePicker({
  label,
  value = '',
  onChange,
  placeholder = 'Select date (YYYY-MM-DD)',
  error = '',
  helperText = '',
  disabled = false,
  clearable = true,
  style,
}) {
  const [modalVisible, setModalVisible] = useState(false);
  const initialCursor = parseYmdParts(value);
  const [viewYear, setViewYear] = useState(initialCursor.year);
  const [viewMonth, setViewMonth] = useState(initialCursor.monthIndex);

  const todayYmd = getTodayYmd();

  const openModal = () => {
    const parts = parseYmdParts(value);
    setViewYear(parts.year);
    setViewMonth(parts.monthIndex);
    setModalVisible(true);
  };

  const shiftMonth = (delta) => {
    let nextMonth = viewMonth + delta;
    let nextYear = viewYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    setViewMonth(nextMonth);
    setViewYear(nextYear);
  };

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayOfWeek; i += 1) {
      cells.push({ key: `empty-start-${i}`, day: null, ymd: null });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({
        key: `day-${day}`,
        day,
        ymd: formatYmd(viewYear, viewMonth, day),
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push({
        key: `empty-end-${cells.length}`,
        day: null,
        ymd: null,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const handleSelectDay = (ymd) => {
    if (onChange) {
      onChange(ymd);
    }
    setModalVisible(false);
  };

  const hasValue = Boolean(value);

  return (
    <View style={[styles.container, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TouchableOpacity
        activeOpacity={0.8}
        disabled={disabled}
        onPress={openModal}
        accessibilityRole="button"
        accessibilityLabel={label || placeholder}
        style={[
          styles.trigger,
          Boolean(error) && styles.triggerError,
          disabled && styles.triggerDisabled,
        ]}
      >
        <Ionicons
          name="calendar-outline"
          size={18}
          color={error ? colors.error : colors.secondaryDark}
          style={styles.leftIcon}
        />

        <Text
          numberOfLines={1}
          style={[styles.triggerText, !hasValue && styles.placeholderText]}
        >
          {hasValue ? value : placeholder}
        </Text>

        {clearable && hasValue && !disabled ? (
          <TouchableOpacity
            onPress={() => onChange && onChange('')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label || 'date'}`}
            style={styles.clearBtn}
          >
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}

        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </TouchableOpacity>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setModalVisible(false)}
          />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label || 'Select Date'}</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close calendar"
              >
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.calendarNav}>
              <TouchableOpacity
                onPress={() => setViewYear((y) => y - 1)}
                style={styles.navBtn}
                accessibilityLabel="Previous year"
              >
                <Ionicons
                  name="play-back-outline"
                  size={15}
                  color={colors.textPrimary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => shiftMonth(-1)}
                style={styles.navBtn}
                accessibilityLabel="Previous month"
              >
                <Ionicons
                  name="chevron-back"
                  size={18}
                  color={colors.textPrimary}
                />
              </TouchableOpacity>

              <Text style={styles.monthYearLabel}>
                {MONTH_NAMES[viewMonth]} {viewYear}
              </Text>

              <TouchableOpacity
                onPress={() => shiftMonth(1)}
                style={styles.navBtn}
                accessibilityLabel="Next month"
              >
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.textPrimary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setViewYear((y) => y + 1)}
                style={styles.navBtn}
                accessibilityLabel="Next year"
              >
                <Ionicons
                  name="play-forward-outline"
                  size={15}
                  color={colors.textPrimary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.weekdayRow}>
              {WEEKDAYS.map((dayName) => (
                <Text key={dayName} style={styles.weekdayCell}>
                  {dayName}
                </Text>
              ))}
            </View>

            <View style={styles.daysGrid}>
              {calendarCells.map((cell) => {
                if (!cell.day) {
                  return <View key={cell.key} style={styles.dayCellWrapper} />;
                }

                const isSelected = cell.ymd === value;
                const isToday = cell.ymd === todayYmd;

                return (
                  <View key={cell.key} style={styles.dayCellWrapper}>
                    <TouchableOpacity
                      onPress={() => handleSelectDay(cell.ymd)}
                      style={[
                        styles.dayCell,
                        isToday && !isSelected && styles.dayCellToday,
                        isSelected && styles.dayCellSelected,
                      ]}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isToday && !isSelected && styles.dayTextToday,
                          isSelected && styles.dayTextSelected,
                        ]}
                      >
                        {cell.day}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>

            <View style={styles.footerRow}>
              <TouchableOpacity
                style={styles.footerBtn}
                onPress={() => handleSelectDay(todayYmd)}
              >
                <Text style={styles.footerBtnText}>Today</Text>
              </TouchableOpacity>

              {clearable ? (
                <TouchableOpacity
                  style={styles.footerBtn}
                  onPress={() => handleSelectDay('')}
                >
                  <Text style={[styles.footerBtnText, styles.clearBtnText]}>
                    Clear
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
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
    width: '100%',
    maxWidth: 400,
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
  },
  calendarNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthYearLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    flex: 1,
  },
  weekdayRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    marginBottom: 4,
  },
  weekdayCell: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.bold,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
  },
  dayCellWrapper: {
    width: '14.285%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3,
  },
  dayCell: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: colors.secondaryDark,
    backgroundColor: colors.secondarySoft,
  },
  dayCellSelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
  },
  dayTextToday: {
    color: colors.textPrimary,
    fontWeight: typography.weights.bold,
  },
  dayTextSelected: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  footerBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  footerBtnText: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  clearBtnText: {
    color: colors.error,
  },
});
