import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, AppCard, Badge, SectionHeader } from '@/components';
import { getCategoryMeta } from '@/constants/categories';
import {
  BottomTabInset,
  MaxContentWidth,
  Palette,
  Radii,
  Shadows,
  Spacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  addLicence,
  computeDashboardSummary,
  formatRelativeTime,
  getCurrentUser,
  getExpiryDisplay,
  loadActivities,
  loadLicences,
  renewLicence,
  subscribeToLicenceChanges,
} from '@/services';
import type { ActivityItem, LicenceRecord } from '@/types';

function defaultExpiryDate(days = 20): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [userName, setUserName] = useState('Professional');
  const [licences, setLicences] = useState<LicenceRecord[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  // Add Licence form state
  const [name, setName] = useState('');
  const [provider, setProvider] = useState('');
  const [category, setCategory] = useState('Software');
  const [licenceNumber, setLicenceNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState(defaultExpiryDate(20));
  const [formError, setFormError] = useState<string | null>(null);

  const refreshDashboard = useCallback(async () => {
    const [loadedLicences, loadedActivities, user] = await Promise.all([
      loadLicences(),
      loadActivities(),
      getCurrentUser(),
    ]);
    setLicences(loadedLicences);
    setActivities(loadedActivities);
    if (user?.name) setUserName(user.name.split(' ')[0]);
  }, []);

  // Load on focus and automatically update whenever licence records change
  useFocusEffect(
    useCallback(() => {
      refreshDashboard();
    }, [refreshDashboard]),
  );

  useEffect(() => {
    const unsubscribe = subscribeToLicenceChanges(() => {
      refreshDashboard();
    });
    return unsubscribe;
  }, [refreshDashboard]);

  const summary = useMemo(() => computeDashboardSummary(licences), [licences]);

  const handleQuickRenew = async (id: string) => {
    await renewLicence(id, 12);
  };

  const handleRenewNext = async () => {
    if (summary.upcomingRenewals.length > 0) {
      await renewLicence(summary.upcomingRenewals[0].id, 12);
    }
  };

  const handleAddLicence = async () => {
    setFormError(null);
    if (!name.trim()) {
      setFormError('Licence name is required.');
      return;
    }
    if (!provider.trim()) {
      setFormError('Provider name is required.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDate.trim())) {
      setFormError('Use expiry date format YYYY-MM-DD.');
      return;
    }

    await addLicence({
      name,
      provider,
      category,
      licenceNumber,
      expiryDate,
    });

    setName('');
    setProvider('');
    setCategory('Software');
    setLicenceNumber('');
    setExpiryDate(defaultExpiryDate(20));
    setModalVisible(false);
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
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(380).springify()} style={styles.header}>
            <View style={styles.headerText}>
              <Text style={[styles.greeting, { color: theme.textSecondary }]}>
                Welcome back, {userName}
              </Text>
              <Text style={[styles.brandTitle, { color: theme.text }]}>Dashboard</Text>
            </View>
            <Pressable
              onPress={() => router.push('/add-licence')}
              style={[styles.addCircle, { backgroundColor: theme.primary }, Shadows.sm]}
              accessibilityLabel="Add licence">
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' } as any}
                tintColor={Palette.white}
                size={20}
              />
            </Pressable>
          </Animated.View>

          {/* Summary Count Cards: Total, Active, Expired */}
          <Animated.View
            entering={FadeInDown.delay(60).duration(420).springify()}
            style={styles.countsRow}>
            <AppCard style={styles.countCard} shadow="sm">
              <View style={[styles.countIcon, { backgroundColor: theme.primarySoft }]}>
                <SymbolView
                  name={{ ios: 'doc.text.fill', android: 'description', web: 'description' } as any}
                  tintColor={theme.primary}
                  size={18}
                />
              </View>
              <Text style={[styles.countValue, { color: theme.text }]}>{summary.total}</Text>
              <Text style={[styles.countLabel, { color: theme.textSecondary }]}>Total</Text>
            </AppCard>

            <AppCard style={styles.countCard} shadow="sm">
              <View style={[styles.countIcon, { backgroundColor: Palette.successSoft }]}>
                <SymbolView
                  name={
                    {
                      ios: 'checkmark.shield.fill',
                      android: 'verified',
                      web: 'verified',
                    } as any
                  }
                  tintColor={Palette.success}
                  size={18}
                />
              </View>
              <Text style={[styles.countValue, { color: Palette.success }]}>{summary.active}</Text>
              <Text style={[styles.countLabel, { color: theme.textSecondary }]}>Active</Text>
            </AppCard>

            <AppCard style={styles.countCard} shadow="sm">
              <View style={[styles.countIcon, { backgroundColor: Palette.warningSoft }]}>
                <SymbolView
                  name={
                    {
                      ios: 'clock.fill',
                      android: 'schedule',
                      web: 'schedule',
                    } as any
                  }
                  tintColor={Palette.warning}
                  size={18}
                />
              </View>
              <Text style={[styles.countValue, { color: Palette.warning }]}>{summary.expiring}</Text>
              <Text style={[styles.countLabel, { color: theme.textSecondary }]}>Expiring</Text>
            </AppCard>

            <AppCard style={styles.countCard} shadow="sm">
              <View style={[styles.countIcon, { backgroundColor: '#FEF2F2' }]}>
                <SymbolView
                  name={
                    {
                      ios: 'exclamationmark.triangle.fill',
                      android: 'warning',
                      web: 'warning',
                    } as any
                  }
                  tintColor="#DC2626"
                  size={18}
                />
              </View>
              <Text style={[styles.countValue, { color: '#DC2626' }]}>{summary.expired}</Text>
              <Text style={[styles.countLabel, { color: theme.textSecondary }]}>Expired</Text>
            </AppCard>
          </Animated.View>

          {/* Quick Action Buttons */}
          <Animated.View entering={FadeInDown.delay(130).duration(420).springify()}>
            <SectionHeader title="Quick Actions" />
            <View style={styles.quickActionsRow}>
              <ActionButton
                label="Add Licence"
                variant="primary"
                icon={{ ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' }}
                onPress={() => router.push('/add-licence')}
                style={styles.quickBtn}
              />
              <ActionButton
                label="Renew Next"
                variant="secondary"
                icon={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                onPress={handleRenewNext}
                style={styles.quickBtn}
              />
              <ActionButton
                label="My Licences"
                variant="secondary"
                icon={{ ios: 'doc.text.fill', android: 'description', web: 'description' }}
                onPress={() => router.push('/(tabs)/licences')}
                style={styles.quickBtn}
              />
            </View>
          </Animated.View>

          {/* Upcoming Renewals & Expiring Licences */}
          <Animated.View entering={FadeInDown.delay(200).duration(420).springify()}>
            <SectionHeader
              title="Upcoming Renewals & Expiring"
              actionLabel={`${summary.upcomingRenewals.length} due`}
              onActionPress={() => setModalVisible(true)}
            />
            {summary.upcomingRenewals.length === 0 ? (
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
                  size={24}
                />
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  All licences are up to date. Never a renewal missed!
                </Text>
              </AppCard>
            ) : (
              <View style={styles.list}>
                {summary.upcomingRenewals.map((item) => {
                  const expiry = getExpiryDisplay(item.expiryDate);
                  const isExpired = expiry.status === 'expired';
                  const cat = getCategoryMeta(item.category);
                  return (
                    <AppCard key={item.id} shadow="sm" style={styles.renewalCard}>
                      <View
                        style={[
                          styles.renewalIcon,
                          {
                            backgroundColor: isExpired ? '#FEF2F2' : cat.softBg,
                          },
                        ]}>
                        <SymbolView
                          name={cat.icon as any}
                          tintColor={isExpired ? '#DC2626' : cat.color}
                          size={20}
                        />
                      </View>
                      <View style={styles.renewalBody}>
                        <Text style={[styles.renewalTitle, { color: theme.text }]}>
                          {item.name}
                        </Text>
                        <Text style={[styles.renewalMeta, { color: theme.textSecondary }]}>
                          {cat.label} · {item.provider} · {item.expiryDate}
                        </Text>
                        <View style={styles.renewalBadgeRow}>
                          <Badge
                            label={`${expiry.label} · ${expiry.detail}`}
                            tone={expiry.badgeTone}
                          />
                        </View>
                      </View>
                      <Pressable
                        onPress={() => handleQuickRenew(item.id)}
                        style={[styles.renewChip, { backgroundColor: theme.primarySoft }]}>
                        <Text style={[styles.renewChipText, { color: theme.primary }]}>Renew</Text>
                      </Pressable>
                    </AppCard>
                  );
                })}
              </View>
            )}
          </Animated.View>

          {/* Recent Activities */}
          <Animated.View entering={FadeInDown.delay(270).duration(420).springify()}>
            <SectionHeader title="Recent Activities" />
            <AppCard shadow="sm" style={styles.activityCard}>
              {activities.slice(0, 5).map((act, index) => (
                <View
                  key={act.id}
                  style={[
                    styles.activityRow,
                    index > 0 && {
                      borderTopWidth: 1,
                      borderTopColor: theme.border,
                      paddingTop: Spacing.two + 4,
                    },
                  ]}>
                  <View style={[styles.activityDotWrap, { backgroundColor: theme.primarySoft }]}>
                    <SymbolView
                      name={
                        (act.type === 'renewed'
                          ? { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }
                          : act.type === 'added'
                            ? { ios: 'plus', android: 'add', web: 'add' }
                            : { ios: 'bell.fill', android: 'notifications', web: 'notifications' }) as any
                      }
                      tintColor={theme.primary}
                      size={14}
                    />
                  </View>
                  <View style={styles.activityBody}>
                    <Text style={[styles.activityTitle, { color: theme.text }]}>{act.title}</Text>
                    <Text style={[styles.activitySub, { color: theme.textSecondary }]}>
                      {act.subtitle}
                    </Text>
                  </View>
                  <Text style={[styles.activityTime, { color: theme.textMuted }]}>
                    {formatRelativeTime(act.timestamp)}
                  </Text>
                </View>
              ))}
            </AppCard>
          </Animated.View>
        </View>
      </ScrollView>

      {/* Quick-Action Add Licence Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface }, Shadows.lg]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Add New Licence</Text>
              <Pressable onPress={() => setModalVisible(false)} hitSlop={8}>
                <SymbolView
                  name={{ ios: 'xmark.circle.fill', android: 'close', web: 'close' } as any}
                  tintColor={theme.textMuted}
                  size={22}
                />
              </Pressable>
            </View>

            {formError && <Text style={styles.formError}>{formError}</Text>}

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Licence name (e.g. Zoom Pro)"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.modalInput,
                { backgroundColor: theme.background, borderColor: theme.border, color: theme.text },
              ]}
            />
            <TextInput
              value={provider}
              onChangeText={setProvider}
              placeholder="Provider (e.g. Zoom)"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.modalInput,
                { backgroundColor: theme.background, borderColor: theme.border, color: theme.text },
              ]}
            />
            <TextInput
              value={category}
              onChangeText={setCategory}
              placeholder="Category (e.g. Software)"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.modalInput,
                { backgroundColor: theme.background, borderColor: theme.border, color: theme.text },
              ]}
            />
            <TextInput
              value={licenceNumber}
              onChangeText={setLicenceNumber}
              placeholder="Licence number (optional)"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.modalInput,
                { backgroundColor: theme.background, borderColor: theme.border, color: theme.text },
              ]}
            />
            <TextInput
              value={expiryDate}
              onChangeText={setExpiryDate}
              placeholder="Expiry date (YYYY-MM-DD)"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.modalInput,
                { backgroundColor: theme.background, borderColor: theme.border, color: theme.text },
              ]}
            />

            <View style={styles.modalActions}>
              <ActionButton
                label="Cancel"
                variant="secondary"
                onPress={() => setModalVisible(false)}
                style={styles.modalBtn}
              />
              <ActionButton
                label="Save Licence"
                variant="primary"
                onPress={handleAddLicence}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerText: { gap: 2 },
  greeting: {
    fontSize: 13,
    fontWeight: '500',
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  addCircle: {
    width: 44,
    height: 44,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two + 2,
  },
  countCard: {
    flexGrow: 1,
    flexBasis: '22%',
    minWidth: 135,
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.two,
    gap: 6,
  },
  countIcon: {
    width: 36,
    height: 36,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countValue: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  countLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  quickActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  quickBtn: {
    flexGrow: 1,
    minWidth: 115,
  },
  list: {
    gap: Spacing.two + 2,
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
  renewalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  renewalIcon: {
    width: 42,
    height: 42,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  renewalBody: {
    flex: 1,
    gap: 3,
  },
  renewalTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  renewalMeta: {
    fontSize: 12,
  },
  renewalBadgeRow: {
    marginTop: 2,
  },
  renewChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    borderRadius: Radii.full,
  },
  renewChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  activityCard: {
    gap: Spacing.two + 4,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 4,
  },
  activityDotWrap: {
    width: 30,
    height: 30,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityBody: {
    flex: 1,
    gap: 2,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  activitySub: {
    fontSize: 12,
  },
  activityTime: {
    fontSize: 11,
    fontWeight: '500',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.three,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    borderRadius: Radii.xl,
    padding: Spacing.four,
    gap: Spacing.two + 4,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.one,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
  },
  formError: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '500',
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.three,
    height: 46,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  modalBtn: {
    flex: 1,
  },
});
