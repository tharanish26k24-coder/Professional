import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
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
import { getCategoryMeta, LICENCE_CATEGORIES } from '@/constants/categories';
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
import type { LicenceRecord } from '@/types';

const CATEGORY_FILTERS = ['All', ...LICENCE_CATEGORIES.map((c) => c.id)];

export function LicencesScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [licences, setLicences] = useState<LicenceRecord[]>([]);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [viewing, setViewing] = useState<LicenceRecord | null>(null);
  const [deleting, setDeleting] = useState<LicenceRecord | null>(null);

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
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.licenceNumber.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [licences, query, selectedCategory]);

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    await deleteLicence(deleting.id);
    if (viewing?.id === deleting.id) setViewing(null);
    setDeleting(null);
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
          <Animated.View entering={FadeInDown.duration(360).springify()} style={styles.header}>
            <View style={styles.headerText}>
              <Text style={[styles.title, { color: theme.text }]}>My Licences</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                View, search, filter, edit, and manage all saved licences.
              </Text>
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

          {/* Search Bar */}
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
                placeholder="Search name, number, authority, or category..."
                placeholderTextColor={theme.textMuted}
                style={[styles.searchInput, { color: theme.text }]}
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <SymbolView
                    name={{ ios: 'xmark.circle.fill', android: 'close', web: 'close' } as any}
                    tintColor={theme.textMuted}
                    size={16}
                  />
                </Pressable>
              )}
            </View>
          </Animated.View>

          {/* Category Filter Chips */}
          <Animated.View entering={FadeInDown.delay(110).duration(380).springify()}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}>
              {CATEGORY_FILTERS.map((catId) => {
                const active = selectedCategory === catId;
                return (
                  <Pressable
                    key={catId}
                    onPress={() => setSelectedCategory(catId)}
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
                      {catId}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Animated.View>

          {/* Licence Cards */}
          <Animated.View entering={FadeInDown.delay(160).duration(400).springify()}>
            <SectionHeader
              title="Saved Licences"
              actionLabel={`${filtered.length} found`}
              onActionPress={() => {
                setSelectedCategory('All');
                setQuery('');
              }}
            />
            {filtered.length === 0 ? (
              <AppCard shadow="sm" style={styles.emptyCard}>
                <SymbolView
                  name={{ ios: 'doc.text.magnifyingglass', android: 'search_off', web: 'search_off' } as any}
                  tintColor={theme.textMuted}
                  size={28}
                />
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No licences match your search or category filter.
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
                      {/* Top Row */}
                      <View style={styles.cardTop}>
                        <View style={[styles.catIconBox, { backgroundColor: cat.softBg }]}>
                          <SymbolView name={cat.icon as any} tintColor={cat.color} size={20} />
                        </View>
                        <View style={styles.cardTitleWrap}>
                          <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <Text style={[styles.cardMeta, { color: theme.textSecondary }]}>
                            #{item.licenceNumber} · {cat.label}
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
                          tone={
                            status === 'active'
                              ? 'success'
                              : status === 'expiring'
                                ? 'primary'
                                : 'neutral'
                          }
                        />
                      </View>

                      {/* Details Row */}
                      <View style={styles.detailsRow}>
                        <Text style={[styles.expiryText, { color: theme.textSecondary }]}>
                          Expiry: <Text style={{ fontWeight: '600', color: theme.text }}>{item.expiryDate}</Text>
                        </Text>
                      </View>

                      {/* Actions Row: View, Edit, Delete */}
                      <View style={[styles.actionRow, { borderTopColor: theme.border }]}>
                        <Pressable
                          onPress={() =>
                            router.push({ pathname: '/licence-details', params: { id: item.id } })
                          }
                          style={[styles.actionBtn, { backgroundColor: theme.backgroundElement }]}>
                          <SymbolView
                            name={{ ios: 'eye.fill', android: 'visibility', web: 'visibility' } as any}
                            tintColor={theme.text}
                            size={14}
                          />
                          <Text style={[styles.actionText, { color: theme.text }]}>View</Text>
                        </Pressable>

                        <Pressable
                          onPress={() => router.push({ pathname: '/add-licence', params: { id: item.id } })}
                          style={[styles.actionBtn, { backgroundColor: theme.primarySoft }]}>
                          <SymbolView
                            name={{ ios: 'pencil', android: 'edit', web: 'edit' } as any}
                            tintColor={theme.primary}
                            size={14}
                          />
                          <Text style={[styles.actionText, { color: theme.primary }]}>Edit</Text>
                        </Pressable>

                        <Pressable
                          onPress={() => setDeleting(item)}
                          style={[styles.actionBtn, { backgroundColor: '#FEF2F2' }]}>
                          <SymbolView
                            name={{ ios: 'trash.fill', android: 'delete', web: 'delete' } as any}
                            tintColor="#DC2626"
                            size={14}
                          />
                          <Text style={[styles.actionText, { color: '#DC2626' }]}>Delete</Text>
                        </Pressable>
                      </View>
                    </AppCard>
                  );
                })}
              </View>
            )}
          </Animated.View>
        </View>
      </ScrollView>

      {/* View Details Modal */}
      <Modal
        visible={viewing !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setViewing(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setViewing(null)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: theme.surface }, Shadows.lg]}
            onPress={() => undefined}>
            {viewing && (() => {
              const cat = getCategoryMeta(viewing.category);
              const status = getLicenceStatus(viewing.expiryDate);
              return (
                <>
                  <View style={styles.modalHeader}>
                    <View style={[styles.modalIcon, { backgroundColor: cat.softBg }]}>
                      <SymbolView name={cat.icon as any} tintColor={cat.color} size={22} />
                    </View>
                    <View style={styles.modalTitleWrap}>
                      <Text style={[styles.modalTitle, { color: theme.text }]}>{viewing.name}</Text>
                      <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
                        {cat.label}
                      </Text>
                    </View>
                    <Badge
                      label={status === 'expired' ? 'Expired' : status === 'expiring' ? 'Expiring' : 'Active'}
                      tone={status === 'active' ? 'success' : status === 'expiring' ? 'primary' : 'neutral'}
                    />
                  </View>

                  <View style={[styles.detailList, { borderColor: theme.border }]}>
                    <DetailRow label="Licence Number" value={viewing.licenceNumber} />
                    <DetailRow label="Issuing Authority" value={viewing.provider} />
                    {viewing.issueDate && (
                      <DetailRow label="Issue Date" value={viewing.issueDate} />
                    )}
                    <DetailRow label="Expiry Date" value={viewing.expiryDate} />
                  </View>

                  <View style={styles.modalActions}>
                    <ActionButton
                      label="Renew +1 Yr"
                      variant="secondary"
                      onPress={async () => {
                        await renewLicence(viewing.id, 12);
                        setViewing(null);
                      }}
                      style={styles.modalBtn}
                    />
                    <ActionButton
                      label="Edit"
                      variant="primary"
                      onPress={() => {
                        const id = viewing.id;
                        setViewing(null);
                        router.push({ pathname: '/add-licence', params: { id } });
                      }}
                      style={styles.modalBtn}
                    />
                  </View>
                </>
              );
            })()}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleting !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleting(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setDeleting(null)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: theme.surface }, Shadows.lg]}
            onPress={() => undefined}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Delete Licence?</Text>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              Are you sure you want to remove{' '}
              <Text style={{ fontWeight: '700', color: theme.text }}>{deleting?.name}</Text>? This
              action cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <ActionButton
                label="Cancel"
                variant="secondary"
                onPress={() => setDeleting(null)}
                style={styles.modalBtn}
              />
              <Pressable onPress={handleConfirmDelete} style={styles.deleteConfirmBtn}>
                <Text style={styles.deleteConfirmText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: theme.text }]}>{value}</Text>
    </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  headerText: { flex: 1, gap: 4 },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  addCircle: {
    width: 44,
    height: 44,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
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
    gap: Spacing.two + 2,
  },
  catIconBox: {
    width: 42,
    height: 42,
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
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expiryText: {
    fontSize: 13,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    borderTopWidth: 1,
    paddingTop: Spacing.two + 2,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: Radii.md,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyCard: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.four,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: Radii.xl,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
  },
  modalIcon: {
    width: 44,
    height: 44,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitleWrap: {
    flex: 1,
    gap: 2,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalSub: {
    fontSize: 14,
    lineHeight: 20,
  },
  detailList: {
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.three,
    gap: Spacing.two + 2,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  detailLabel: {
    fontSize: 13,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  modalBtn: {
    flex: 1,
  },
  deleteConfirmBtn: {
    flex: 1,
    backgroundColor: '#DC2626',
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  deleteConfirmText: {
    color: Palette.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
