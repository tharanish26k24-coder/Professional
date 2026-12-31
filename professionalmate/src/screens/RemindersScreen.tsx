import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, AppCard, Badge, SectionHeader } from '@/components';
import { getCategoryMeta } from '@/constants/categories';
import {
  BottomTabInset,
  MaxContentWidth,
  Palette,
  Radii,
  Spacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  cancelAllScheduledReminders,
  DEFAULT_REMINDER_PREFS,
  getDaysRemaining,
  getExpiryDisplay,
  getNextReminderWindow,
  loadLicences,
  loadReminderPrefs,
  REMINDER_DAY_OPTIONS,
  type ReminderDayOption,
  type ReminderPreferences,
  renewLicence,
  saveReminderPrefs,
  scheduleLicenceReminders,
  subscribeToLicenceChanges,
} from '@/services';
import type { LicenceRecord } from '@/types';

export function RemindersScreen() {
  const theme = useTheme();
  const [licences, setLicences] = useState<LicenceRecord[]>([]);
  const [prefs, setPrefs] = useState<ReminderPreferences>(DEFAULT_REMINDER_PREFS);
  const [notificationStatus, setNotificationStatus] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [loadedLicences, loadedPrefs] = await Promise.all([
      loadLicences(),
      loadReminderPrefs(),
    ]);
    setLicences(loadedLicences);
    setPrefs(loadedPrefs);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    return subscribeToLicenceChanges(refresh);
  }, [refresh]);

  const handleToggleMaster = async (enabled: boolean) => {
    const next: ReminderPreferences = { ...prefs, enabled };
    setPrefs(next);
    await saveReminderPrefs(next);
    if (!enabled) {
      await cancelAllScheduledReminders();
      setNotificationStatus('All scheduled renewal notifications cancelled.');
    } else {
      const result = await scheduleLicenceReminders(licences, next);
      setNotificationStatus(result.message);
    }
  };

  const handleToggleDay = async (day: ReminderDayOption) => {
    const exists = prefs.leadDays.includes(day);
    const nextDays = exists
      ? prefs.leadDays.filter((d) => d !== day)
      : [...prefs.leadDays, day].sort((a, b) => b - a);
    const next: ReminderPreferences = { ...prefs, leadDays: nextDays };
    setPrefs(next);
    await saveReminderPrefs(next);
    const result = await scheduleLicenceReminders(licences, next);
    setNotificationStatus(result.message);
  };

  const handleSyncNotifications = async () => {
    const result = await scheduleLicenceReminders(licences, prefs);
    setNotificationStatus(result.message);
  };

  const maxLeadDays = prefs.leadDays.length > 0 ? Math.max(...prefs.leadDays) : 0;

  const { overdue, upcoming } = useMemo(() => {
    const overdueList: LicenceRecord[] = [];
    const upcomingList: LicenceRecord[] = [];

    for (const lic of licences) {
      const days = getDaysRemaining(lic.expiryDate);
      if (days < 0) overdueList.push(lic);
      else if (prefs.enabled && maxLeadDays > 0 && days <= maxLeadDays) {
        upcomingList.push(lic);
      }
    }

    overdueList.sort((a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate));
    upcomingList.sort((a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate));

    return { overdue: overdueList, upcoming: upcomingList };
  }, [licences, prefs.enabled, maxLeadDays]);

  const renderItem = (item: LicenceRecord, isOverdue: boolean) => {
    const expiry = getExpiryDisplay(item.expiryDate);
    const cat = getCategoryMeta(item.category);
    const windowDay = !isOverdue ? getNextReminderWindow(expiry.days, prefs.leadDays) : null;

    return (
      <AppCard key={item.id} shadow="sm" style={styles.card}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: isOverdue ? '#FEF2F2' : cat.softBg },
          ]}>
          <SymbolView
            name={cat.icon as any}
            tintColor={isOverdue ? '#DC2626' : cat.color}
            size={20}
          />
        </View>
        <View style={styles.body}>
          <Text style={[styles.itemTitle, { color: theme.text }]}>{item.name}</Text>
          <Text style={[styles.itemMeta, { color: theme.textSecondary }]}>
            {cat.label} · {item.provider} · {item.expiryDate}
          </Text>
          <View style={styles.badgeRow}>
            <Badge
              label={expiry.detail}
              tone={isOverdue ? 'neutral' : 'primary'}
            />
            {windowDay !== null && (
              <Badge label={`${windowDay}-day alert`} tone="success" />
            )}
          </View>
        </View>
        <Pressable
          onPress={() => renewLicence(item.id, 12)}
          style={[styles.renewBtn, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.renewText, { color: theme.primary }]}>Renew</Text>
        </Pressable>
      </AppCard>
    );
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: BottomTabInset + Spacing.five },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <Animated.View entering={FadeInDown.duration(360).springify()} style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>Reminders</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Configure renewal alerts — Never a Renewal missed.
            </Text>
          </Animated.View>

          {/* Preferences Card */}
          <Animated.View entering={FadeInDown.delay(60).duration(380).springify()}>
            <SectionHeader title="Reminder Preferences" />
            <AppCard shadow="sm" style={styles.prefsCard}>
              <View style={styles.masterRow}>
                <View style={styles.masterText}>
                  <Text style={[styles.masterTitle, { color: theme.text }]}>
                    Enable Renewal Reminders
                  </Text>
                  <Text style={[styles.masterSub, { color: theme.textSecondary }]}>
                    {prefs.enabled
                      ? `${prefs.leadDays.length} alert schedule${prefs.leadDays.length === 1 ? '' : 's'} active`
                      : 'All renewal reminders are paused'}
                  </Text>
                </View>
                <Switch
                  value={prefs.enabled}
                  onValueChange={handleToggleMaster}
                  trackColor={{ false: theme.border, true: theme.primary }}
                  thumbColor={Palette.white}
                />
              </View>

              <View style={[styles.divider, { backgroundColor: theme.border }]} />

              <Text style={[styles.optionsLabel, { color: theme.textSecondary }]}>
                Notify me before expiry (days)
              </Text>
              <View style={styles.optionsRow}>
                {REMINDER_DAY_OPTIONS.map((day) => {
                  const active = prefs.leadDays.includes(day);
                  return (
                    <Pressable
                      key={day}
                      disabled={!prefs.enabled}
                      onPress={() => handleToggleDay(day)}
                      style={[
                        styles.dayChip,
                        {
                          backgroundColor:
                            prefs.enabled && active ? theme.primary : theme.backgroundElement,
                          borderColor:
                            prefs.enabled && active ? theme.primary : theme.border,
                          opacity: prefs.enabled ? 1 : 0.5,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.dayChipText,
                          {
                            color:
                              prefs.enabled && active ? Palette.white : theme.textSecondary,
                          },
                        ]}>
                        {day}d
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <ActionButton
                label="Schedule Notifications"
                variant="secondary"
                icon={{ ios: 'bell.badge.fill', android: 'notifications_active', web: 'notifications_active' }}
                onPress={handleSyncNotifications}
              />

              {notificationStatus && (
                <Text style={[styles.notifStatus, { color: theme.primary }]}>
                  {notificationStatus}
                </Text>
              )}
            </AppCard>
          </Animated.View>

          {/* Expired & Overdue */}
          <Animated.View entering={FadeInDown.delay(130).duration(380).springify()}>
            <SectionHeader title="Expired & Overdue" />
            {overdue.length === 0 ? (
              <AppCard shadow="sm" style={styles.emptyCard}>
                <SymbolView
                  name={
                    {
                      ios: 'checkmark.circle.fill',
                      android: 'check_circle',
                      web: 'check_circle',
                    } as any
                  }
                  tintColor={Palette.success}
                  size={20}
                />
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No overdue licences. Great job!
                </Text>
              </AppCard>
            ) : (
              <View style={styles.list}>{overdue.map((item) => renderItem(item, true))}</View>
            )}
          </Animated.View>

          {/* Upcoming Reminders */}
          <Animated.View entering={FadeInDown.delay(200).duration(380).springify()}>
            <SectionHeader
              title="Upcoming Reminders"
              actionLabel={prefs.enabled ? `Within ${maxLeadDays}d` : 'Paused'}
              onActionPress={() => undefined}
            />
            {!prefs.enabled ? (
              <AppCard shadow="sm" style={styles.emptyCard}>
                <SymbolView
                  name={
                    {
                      ios: 'bell.slash.fill',
                      android: 'notifications_off',
                      web: 'notifications_off',
                    } as any
                  }
                  tintColor={theme.textMuted}
                  size={20}
                />
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  Enable reminders above to view upcoming alerts.
                </Text>
              </AppCard>
            ) : upcoming.length === 0 ? (
              <AppCard shadow="sm" style={styles.emptyCard}>
                <SymbolView
                  name={
                    {
                      ios: 'bell.slash.fill',
                      android: 'notifications_off',
                      web: 'notifications_off',
                    } as any
                  }
                  tintColor={theme.textMuted}
                  size={20}
                />
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No renewals due within your selected reminder windows.
                </Text>
              </AppCard>
            ) : (
              <View style={styles.list}>{upcoming.map((item) => renderItem(item, false))}</View>
            )}
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Platform.OS === 'web' ? Spacing.five + Spacing.four : Spacing.three,
  },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  header: { gap: 4 },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  prefsCard: {
    gap: Spacing.three,
  },
  masterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  masterText: {
    flex: 1,
    gap: 2,
  },
  masterTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  masterSub: {
    fontSize: 12,
  },
  divider: {
    height: 1,
  },
  optionsLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radii.full,
    borderWidth: 1,
    minWidth: 56,
    alignItems: 'center',
  },
  dayChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  notifStatus: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  list: {
    gap: Spacing.two + 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  itemMeta: {
    fontSize: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  renewBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    borderRadius: Radii.full,
  },
  renewText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
  },
  emptyText: {
    fontSize: 14,
    flex: 1,
  },
});
