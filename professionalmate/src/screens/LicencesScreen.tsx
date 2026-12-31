import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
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

import { AppCard, Badge, SectionHeader } from '@/components';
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
  deleteLicence,
  getDaysRemaining,
  getLicenceStatus,
  loadLicences,
  renewLicence,
  subscribeToLicenceChanges,
} from '@/services';
import type { LicenceRecord, LicenceStatus } from '@/types';

const FILTERS: ('all' | LicenceStatus)[] = ['all', 'active', 'expiring', 'expired'];

export function LicencesScreen() {
  const theme = useTheme();
  const [licences, setLicences] = useState<LicenceRecord[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | LicenceStatus>('all');

  const refresh = useCallback(async () => {
    const data = await loadLicences();
    setLicences(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    return subscribeToLicenceChanges(refresh);
  }, [refresh]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return licences.filter((item) => {
      const status = getLicenceStatus(item.expiryDate);
      if (filter !== 'all' && status !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.licenceNumber.toLowerCase().includes(q)
      );
    });
  }, [licences, query, filter]);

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
          <Animated.View entering={FadeInDown.duration(360).springify()} style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>My Licences</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Manage all active, expiring, and expired licences in one place.
            </Text>
          </Animated.View>

          {/* Search */}
          <Animated.View entering={FadeInDown.delay(60).duration(380).springify()}>
            <View
              style={[
                styles.searchWrap,
                { backgroundColor: theme.surface, borderColor: theme.border },
                Shadows.sm,
              ]}>
              <SymbolView
                name={{ ios: 'magnifyingglass', android: 'search', web: 'search' } as any}
                tintColor={theme.textMuted}
                size={16}
              />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search by name, provider, or number..."
                placeholderTextColor={theme.textMuted}
                style={[styles.searchInput, { color: theme.text }]}
              />
            </View>
          </Animated.View>

          {/* Filter Chips */}
          <Animated.View entering={FadeInDown.delay(110).duration(380).springify()}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}>
              {FILTERS.map((f) => {
                const active = filter === f;
                const label = f.charAt(0).toUpperCase() + f.slice(1);
                return (
                  <Pressable
                    key={f}
                    onPress={() => setFilter(f)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.primary : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                      active && Shadows.sm,
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? theme.onPrimary : theme.textSecondary },
                      ]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Animated.View>

          {/* List */}
          <Animated.View entering={FadeInDown.delay(160).duration(400).springify()}>
            <SectionHeader
              title="Records"
              actionLabel={`${filtered.length} shown`}
              onActionPress={() => {
                setFilter('all');
                setQuery('');
              }}
            />
            {filtered.length === 0 ? (
              <AppCard shadow="sm" style={styles.emptyCard}>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No licences match your current filter.
                </Text>
              </AppCard>
            ) : (
              <View style={styles.list}>
                {filtered.map((item) => {
                  const status = getLicenceStatus(item.expiryDate);
                  const days = getDaysRemaining(item.expiryDate);
                  const cat = getCategoryMeta(item.category);
                  return (
                    <AppCard key={item.id} shadow="sm" style={styles.card}>
                      <View style={styles.cardTop}>
                        <View style={[styles.catIconBox, { backgroundColor: cat.softBg }]}>
                          <SymbolView name={cat.icon as any} tintColor={cat.color} size={18} />
                        </View>
                        <View style={styles.cardTitleWrap}>
                          <Text style={[styles.cardTitle, { color: theme.text }]}>
                            {item.name}
                          </Text>
                          <Text style={[styles.cardMeta, { color: theme.textSecondary }]}>
                            {cat.label} · {item.provider} · {item.licenceNumber}
                          </Text>
                        </View>
                        <Badge
                          label={
                            status === 'expired'
                              ? 'Expired'
                              : status === 'expiring'
                                ? `${days}d left`
                                : 'Active'
                          }
                          tone={status === 'active' ? 'success' : status === 'expiring' ? 'primary' : 'neutral'}
                        />
                      </View>
                      <View style={styles.cardBottom}>
                        <Text style={[styles.expiryText, { color: theme.textSecondary }]}>
                          Expires {item.expiryDate}
                          {item.renewalCost ? ` · ${item.renewalCost}` : ''}
                        </Text>
                        <View style={styles.actionRow}>
                          <Pressable
                            onPress={() => renewLicence(item.id, 12)}
                            style={[styles.smallBtn, { backgroundColor: theme.primarySoft }]}>
                            <Text style={[styles.smallBtnText, { color: theme.primary }]}>
                              Renew
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() => deleteLicence(item.id)}
                            style={[styles.smallBtn, { backgroundColor: '#FEF2F2' }]}>
                            <SymbolView
                              name={{ ios: 'trash.fill', android: 'delete', web: 'delete' } as any}
                              tintColor="#DC2626"
                              size={14}
                            />
                          </Pressable>
                        </View>
                      </View>
                    </AppCard>
                  );
                })}
              </View>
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
    gap: Spacing.three + 4,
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
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.three,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
  chipRow: {
    gap: Spacing.two,
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    gap: Spacing.two + 4,
  },
  card: {
    gap: Spacing.two + 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two + 2,
  },
  catIconBox: {
    width: 38,
    height: 38,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleWrap: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardMeta: {
    fontSize: 12,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Palette.slate100,
    paddingTop: Spacing.two,
  },
  expiryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.four,
  },
  emptyText: {
    fontSize: 14,
  },
});
