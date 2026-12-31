import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, Badge, SectionHeader } from '@/components';
import {
  BottomTabInset,
  MaxContentWidth,
  Palette,
  Radii,
  Spacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  getDaysRemaining,
  loadLicences,
  renewLicence,
  subscribeToLicenceChanges,
} from '@/services';
import type { LicenceRecord } from '@/types';

export function RemindersScreen() {
  const theme = useTheme();
  const [licences, setLicences] = useState<LicenceRecord[]>([]);

  const refresh = useCallback(async () => {
    setLicences(await loadLicences());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    return subscribeToLicenceChanges(refresh);
  }, [refresh]);

  const { overdue, dueSoon } = useMemo(() => {
    const overdueList: LicenceRecord[] = [];
    const dueSoonList: LicenceRecord[] = [];

    for (const lic of licences) {
      const days = getDaysRemaining(lic.expiryDate);
      if (days < 0) overdueList.push(lic);
      else if (days <= 30) dueSoonList.push(lic);
    }

    overdueList.sort((a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate));
    dueSoonList.sort((a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate));

    return { overdue: overdueList, dueSoon: dueSoonList };
  }, [licences]);

  const renderItem = (item: LicenceRecord, isOverdue: boolean) => {
    const days = getDaysRemaining(item.expiryDate);
    return (
      <AppCard key={item.id} shadow="sm" style={styles.card}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: isOverdue ? '#FEF2F2' : Palette.warningSoft },
          ]}>
          <SymbolView
            name={
              (isOverdue
                ? { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' }
                : { ios: 'bell.badge.fill', android: 'notifications_active', web: 'notifications_active' }) as any
            }
            tintColor={isOverdue ? '#DC2626' : Palette.warning}
            size={20}
          />
        </View>
        <View style={styles.body}>
          <Text style={[styles.itemTitle, { color: theme.text }]}>{item.name}</Text>
          <Text style={[styles.itemMeta, { color: theme.textSecondary }]}>
            {item.provider} · {item.expiryDate}
          </Text>
          <Badge
            label={isOverdue ? `Overdue by ${Math.abs(days)}d` : `Due in ${days}d`}
            tone={isOverdue ? 'neutral' : 'primary'}
          />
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
              Stay ahead of upcoming renewals — Never a Renewal missed.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(80).duration(380).springify()}>
            <SectionHeader title="Expired & Overdue" />
            {overdue.length === 0 ? (
              <AppCard shadow="sm" style={styles.emptyCard}>
                <SymbolView
                  name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' } as any}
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

          <Animated.View entering={FadeInDown.delay(150).duration(380).springify()}>
            <SectionHeader title="Due Within 30 Days" />
            {dueSoon.length === 0 ? (
              <AppCard shadow="sm" style={styles.emptyCard}>
                <SymbolView
                  name={{ ios: 'bell.slash.fill', android: 'notifications_off', web: 'notifications_off' } as any}
                  tintColor={theme.textMuted}
                  size={20}
                />
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No renewals due in the next 30 days.
                </Text>
              </AppCard>
            ) : (
              <View style={styles.list}>{dueSoon.map((item) => renderItem(item, false))}</View>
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
  },
});
