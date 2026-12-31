import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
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
import { getCategoryMeta } from '@/constants/categories';
import {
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
  getLicenceById,
  getLicenceStatus,
  renewLicence,
  subscribeToLicenceChanges,
  updateLicence,
} from '@/services';
import type { LicenceAttachment, LicenceRecord } from '@/types';

export function LicenceDetailsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;

  const [licence, setLicence] = useState<LicenceRecord | null>(null);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [attachModalVisible, setAttachModalVisible] = useState(false);
  const [attachName, setAttachName] = useState('');

  const refresh = useCallback(async () => {
    if (!id) return;
    const record = await getLicenceById(id);
    setLicence(record);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    return subscribeToLicenceChanges(refresh);
  }, [refresh]);

  const handleConfirmDelete = async () => {
    if (!licence) return;
    await deleteLicence(licence.id);
    setDeleteVisible(false);
    router.back();
  };

  const handleAddAttachment = async () => {
    if (!licence || !attachName.trim()) return;
    const nextAttachment: LicenceAttachment = {
      id: `att-${Date.now()}`,
      name: attachName.trim(),
      type: attachName.trim().toLowerCase().endsWith('.pdf') ? 'PDF' : 'Image',
      addedAt: new Date().toISOString().split('T')[0],
    };
    const nextList = [...(licence.attachments ?? []), nextAttachment];
    await updateLicence(licence.id, {
      name: licence.name,
      provider: licence.provider,
      category: licence.category,
      licenceNumber: licence.licenceNumber,
      issueDate: licence.issueDate,
      expiryDate: licence.expiryDate,
      renewalCost: licence.renewalCost,
    });
    setLicence({ ...licence, attachments: nextList });
    setAttachName('');
    setAttachModalVisible(false);
  };

  if (!licence) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <View style={styles.emptyWrap}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Licence not found</Text>
          <ActionButton
            label="Go Back"
            variant="primary"
            onPress={() => router.back()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const cat = getCategoryMeta(licence.category);
  const status = getLicenceStatus(licence.expiryDate);
  const days = getDaysRemaining(licence.expiryDate);
  const attachments = licence.attachments ?? [];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(360).springify()} style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              style={[
                styles.iconCircle,
                { backgroundColor: theme.surface, borderColor: theme.border },
                Shadows.sm,
              ]}
              hitSlop={8}>
              <SymbolView
                name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' } as any}
                tintColor={theme.text}
                size={18}
              />
            </Pressable>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Licence Details</Text>
            <Pressable
              onPress={() =>
                router.push({ pathname: '/add-licence', params: { id: licence.id } })
              }
              style={[
                styles.iconCircle,
                { backgroundColor: theme.primarySoft, borderColor: theme.primaryTint },
              ]}
              hitSlop={8}>
              <SymbolView
                name={{ ios: 'pencil', android: 'edit', web: 'edit' } as any}
                tintColor={theme.primary}
                size={17}
              />
            </Pressable>
          </Animated.View>

          {/* Summary Hero Card */}
          <Animated.View entering={FadeInDown.delay(60).duration(380).springify()}>
            <AppCard shadow="md" style={styles.heroCard}>
              <View style={[styles.heroIcon, { backgroundColor: cat.softBg }]}>
                <SymbolView name={cat.icon as any} tintColor={cat.color} size={30} />
              </View>
              <Text style={[styles.title, { color: theme.text }]}>{licence.name}</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{cat.label}</Text>
              <Badge
                label={
                  status === 'expired'
                    ? `Expired ${Math.abs(days)} days ago`
                    : status === 'expiring'
                      ? `Expiring in ${days} days`
                      : `Active · ${days} days remaining`
                }
                tone={
                  status === 'active'
                    ? 'success'
                    : status === 'expiring'
                      ? 'primary'
                      : 'neutral'
                }
              />
            </AppCard>
          </Animated.View>

          {/* Complete Information Card */}
          <Animated.View entering={FadeInDown.delay(130).duration(380).springify()}>
            <SectionHeader title="Licence Information" />
            <AppCard shadow="sm" style={styles.infoCard}>
              <InfoRow
                icon={{ ios: 'number', android: 'tag', web: 'tag' }}
                label="Licence Number"
                value={licence.licenceNumber}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <InfoRow
                icon={{ ios: 'building.2.fill', android: 'business', web: 'business' }}
                label="Issuing Authority"
                value={licence.provider}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <InfoRow
                icon={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                label="Issue Date"
                value={licence.issueDate ?? 'Not recorded'}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <InfoRow
                icon={{ ios: 'clock.fill', android: 'event', web: 'event' }}
                label="Expiry Date"
                value={licence.expiryDate}
              />
              {licence.renewalCost && (
                <>
                  <View style={[styles.divider, { backgroundColor: theme.border }]} />
                  <InfoRow
                    icon={{ ios: 'creditcard.fill', android: 'payments', web: 'payments' }}
                    label="Renewal Cost"
                    value={licence.renewalCost}
                  />
                </>
              )}
            </AppCard>
          </Animated.View>

          {/* Certificate Attachments */}
          <Animated.View entering={FadeInDown.delay(200).duration(380).springify()}>
            <SectionHeader
              title="Certificate Attachments"
              actionLabel="+ Add"
              onActionPress={() => setAttachModalVisible(true)}
            />
            {attachments.length === 0 ? (
              <AppCard shadow="sm" style={styles.emptyAttachCard}>
                <SymbolView
                  name={{ ios: 'paperclip', android: 'attach_file', web: 'attach_file' } as any}
                  tintColor={theme.textMuted}
                  size={22}
                />
                <Text style={[styles.emptyAttachText, { color: theme.textSecondary }]}>
                  No certificates attached yet. Tap &ldquo;+ Add&rdquo; to record a certificate file.
                </Text>
              </AppCard>
            ) : (
              <View style={styles.attachList}>
                {attachments.map((att) => (
                  <AppCard key={att.id} shadow="sm" style={styles.attachCard}>
                    <View style={[styles.attachIcon, { backgroundColor: theme.primarySoft }]}>
                      <SymbolView
                        name={{ ios: 'doc.fill', android: 'description', web: 'description' } as any}
                        tintColor={theme.primary}
                        size={18}
                      />
                    </View>
                    <View style={styles.attachBody}>
                      <Text style={[styles.attachName, { color: theme.text }]}>{att.name}</Text>
                      <Text style={[styles.attachMeta, { color: theme.textMuted }]}>
                        {att.type} · Added {att.addedAt}
                      </Text>
                    </View>
                  </AppCard>
                ))}
              </View>
            )}
          </Animated.View>

          {/* Actions */}
          <Animated.View
            entering={FadeInDown.delay(260).duration(380).springify()}
            style={styles.actionsWrap}>
            <View style={styles.primaryActions}>
              <ActionButton
                label="Renew +1 Yr"
                variant="secondary"
                icon={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                onPress={() => renewLicence(licence.id, 12)}
                style={styles.flexBtn}
              />
              <ActionButton
                label="Update Licence"
                variant="primary"
                icon={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                onPress={() =>
                  router.push({ pathname: '/add-licence', params: { id: licence.id } })
                }
                style={styles.flexBtn}
              />
            </View>
            <Pressable
              onPress={() => setDeleteVisible(true)}
              style={[styles.deleteBtn, { borderColor: '#FECACA', backgroundColor: '#FEF2F2' }]}>
              <SymbolView
                name={{ ios: 'trash.fill', android: 'delete', web: 'delete' } as any}
                tintColor="#DC2626"
                size={16}
              />
              <Text style={styles.deleteBtnText}>Delete Licence</Text>
            </Pressable>
          </Animated.View>
        </View>
      </ScrollView>

      {/* Add Attachment Modal */}
      <Modal
        visible={attachModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAttachModalVisible(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setAttachModalVisible(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: theme.surface }, Shadows.lg]}
            onPress={() => undefined}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Add Certificate</Text>
            <TextInput
              value={attachName}
              onChangeText={setAttachName}
              placeholder="e.g. medical-certificate-2026.pdf"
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
                onPress={() => setAttachModalVisible(false)}
                style={styles.flexBtn}
              />
              <ActionButton
                label="Attach"
                variant="primary"
                onPress={handleAddAttachment}
                style={styles.flexBtn}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteVisible(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setDeleteVisible(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: theme.surface }, Shadows.lg]}
            onPress={() => undefined}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Delete Licence?</Text>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              This will permanently remove{' '}
              <Text style={{ fontWeight: '700', color: theme.text }}>{licence.name}</Text> and
              refresh your dashboard and reminders.
            </Text>
            <View style={styles.modalActions}>
              <ActionButton
                label="Cancel"
                variant="secondary"
                onPress={() => setDeleteVisible(false)}
                style={styles.flexBtn}
              />
              <Pressable onPress={handleConfirmDelete} style={styles.confirmDeleteBtn}>
                <Text style={styles.confirmDeleteText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: { ios: string; android: string; web: string };
  label: string;
  value: string;
}) {
  const theme = useTheme();
  return (
    <View style={styles.infoRow}>
      <View style={[styles.infoIcon, { backgroundColor: theme.primarySoft }]}>
        <SymbolView name={icon as any} tintColor={theme.primary} size={16} />
      </View>
      <View style={styles.infoText}>
        <Text style={[styles.infoLabel, { color: theme.textMuted }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: theme.text }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Platform.OS === 'web' ? Spacing.four : Spacing.three,
    paddingBottom: Spacing.five,
  },
  container: {
    width: '100%',
    maxWidth: Math.min(620, MaxContentWidth),
    gap: Spacing.four,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: Radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  heroCard: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.four,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: Spacing.one,
  },
  infoCard: {
    gap: Spacing.two + 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    height: 1,
  },
  emptyAttachCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
  },
  emptyAttachText: {
    fontSize: 13,
    flex: 1,
    lineHeight: 19,
  },
  attachList: {
    gap: Spacing.two,
  },
  attachCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
  },
  attachIcon: {
    width: 38,
    height: 38,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachBody: {
    flex: 1,
    gap: 2,
  },
  attachName: {
    fontSize: 14,
    fontWeight: '600',
  },
  attachMeta: {
    fontSize: 12,
  },
  actionsWrap: {
    gap: Spacing.two + 2,
  },
  primaryActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flexBtn: {
    flex: 1,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  deleteBtnText: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: '700',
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
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalSub: {
    fontSize: 14,
    lineHeight: 20,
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
  },
  confirmDeleteBtn: {
    flex: 1,
    backgroundColor: '#DC2626',
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  confirmDeleteText: {
    color: Palette.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
