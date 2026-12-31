import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const MONTHS = [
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

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toISODate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function parseISODate(value: string): Date {
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export type DatePickerFieldProps = {
  label: string;
  value: string;
  onChange: (isoDate: string) => void;
  error?: string;
};

export function DatePickerField({ label, value, onChange, error }: DatePickerFieldProps) {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);

  const initialDate = useMemo(() => parseISODate(value), [value]);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const openPicker = () => {
    const current = parseISODate(value);
    setViewYear(current.getFullYear());
    setViewMonth(current.getMonth());
    setVisible(true);
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <Pressable
        onPress={openPicker}
        style={[
          styles.trigger,
          {
            backgroundColor: theme.background,
            borderColor: error ? '#DC2626' : theme.border,
          },
        ]}>
        <SymbolView
          name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' } as any}
          tintColor={theme.primary}
          size={16}
        />
        <Text style={[styles.triggerText, { color: value ? theme.text : theme.textMuted }]}>
          {value || 'Select date'}
        </Text>
        <SymbolView
          name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' } as any}
          tintColor={theme.textMuted}
          size={16}
        />
      </Pressable>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
          <Pressable
            style={[styles.dialog, { backgroundColor: theme.surface }, Shadows.lg]}
            onPress={() => undefined}>
            {/* Month / Year header */}
            <View style={styles.dialogHeader}>
              <Pressable onPress={goPrevMonth} style={styles.navBtn} hitSlop={8}>
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' } as any}
                  tintColor={theme.text}
                  size={18}
                />
              </Pressable>
              <Text style={[styles.monthTitle, { color: theme.text }]}>
                {MONTHS[viewMonth]} {viewYear}
              </Text>
              <Pressable onPress={goNextMonth} style={styles.navBtn} hitSlop={8}>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' } as any}
                  tintColor={theme.text}
                  size={18}
                />
              </Pressable>
            </View>

            {/* Weekday labels */}
            <View style={styles.weekRow}>
              {WEEKDAYS.map((day) => (
                <Text key={day} style={[styles.weekLabel, { color: theme.textMuted }]}>
                  {day}
                </Text>
              ))}
            </View>

            {/* Day grid */}
            <View style={styles.grid}>
              {calendarCells.map((day, idx) => {
                if (day === null) {
                  return <View key={`empty-${idx}`} style={styles.dayCell} />;
                }
                const iso = toISODate(viewYear, viewMonth, day);
                const selected = iso === value;
                return (
                  <Pressable
                    key={iso}
                    onPress={() => {
                      onChange(iso);
                      setVisible(false);
                    }}
                    style={[
                      styles.dayCell,
                      selected && { backgroundColor: theme.primary, borderRadius: Radii.full },
                    ]}>
                    <Text
                      style={[
                        styles.dayText,
                        { color: selected ? Palette.white : theme.text },
                        selected && styles.dayTextSelected,
                      ]}>
                      {day}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={() => setVisible(false)}
              style={[styles.closeBtn, { backgroundColor: theme.backgroundElement }]}>
              <Text style={[styles.closeBtnText, { color: theme.text }]}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.three,
    height: 48,
  },
  triggerText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '500',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
  },
  dialog: {
    width: '100%',
    maxWidth: 340,
    borderRadius: Radii.xl,
    padding: Spacing.three,
    gap: Spacing.two + 2,
  },
  dialogHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.one,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekLabel: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dayTextSelected: {
    fontWeight: '700',
  },
  closeBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: Radii.md,
    marginTop: Spacing.one,
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
