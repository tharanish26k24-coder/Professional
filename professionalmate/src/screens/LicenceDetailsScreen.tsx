import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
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
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, AppCard, Badge, DatePickerField, SectionHeader } from '@/components';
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
  addLicenceAttachment,
  deleteLicence,
  getChecklistProgress,
  getDaysRemaining,
  getDefaultChecklist,
  getLicenceById,
  getLicenceStatus,
  persistFileUri,
  removeLicenceAttachment,
  renewLicenceWithDate,
  subscribeToLicenceChanges,
  toggleChecklistItem,
} from '@/services';
import type { LicenceRecord } from '@/types';

function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function LicenceDetailsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;

  const [licence, setLicence] = useState<LicenceRecord | null>(null);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [renewVisible, setRenewVisible] = useState(false);
  const [nextExpiryDate, setNextExpiryDate] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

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

  const handlePickPdf = async () => {
    if (!licence) return;
    setUploadError(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets?.length) return;
      const file = result.assets[0];
      const fileName = file.name || 'certificate.pdf';
      const storedUri = await persistFileUri(file.uri, fileName);

      await addLicenceAttachment(licence.id, {
        name: fileName,
        type: 'PDF',
        uri: storedUri,
        mimeType: file.mimeType ?? 'application/pdf',
        size: file.size,
      });
    } catch {
      setUploadError('Unable to pick PDF document. Please try again.');
    }
  };

  const handlePickImage = async () => {
    if (!licence) return;
    setUploadError(null);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setUploadError('Media library permission is required to upload certificate images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
        allowsEditing: false,
      });

      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const fallbackName = `certificate-${Date.now()}.jpg`;
      const fileName = asset.fileName || fallbackName;
      const storedUri = await persistFileUri(asset.uri, fileName);

      await addLicenceAttachment(licence.id, {
        name: fileName,
        type: 'Image',
        uri: storedUri,
        mimeType: asset.mimeType ?? 'image/jpeg',
        size: asset.fileSize,
      });
    } catch {
      setUploadError('Unable to pick image. Please try again.');
    }
  };

  const handleOpenRenew = () => {
    if (!licence) return;
    const base = new Date(`${licence.expiryDate}T00:00:00`);
    const today = new Date();
    const start = base > today ? base : today;
    start.setFullYear(start.getFullYear() + 1);
    setNextExpiryDate(start.toISOString().split('T')[0]);
    setRenewVisible(true);
  };

  const handleConfirmRenew = async () => {
    if (!licence || !/^\d{4}-\d{2}-\d{2}$/.test(nextExpiryDate)) return;
    await renewLicenceWithDate(licence.id, nextExpiryDate);
    setRenewVisible(false);
  };

  const handleRemoveAttachment = async (attachmentId: string) => {
    if (!licence) return;
    await removeLicenceAttachment(licence.id, attachmentId);
  };

  if (!licence) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <View style={styles.emptyWrap}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Licence not found</Text>
          <ActionButton label="Go Back" variant="primary" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const cat = getCategoryMeta(licence.category);
  const status = getLicenceStatus(licence.expiryDate);
  const days = getDaysRemaining(licence.expiryDate);
  const attachments = licence.attachments ?? [];
  const checklist =
    licence.renewalChecklist && licence.renewalChecklist.length > 0
      ? licence.renewalChecklist
      : getDefaultChecklist();
  const checklistProgress = getChecklistProgress(checklist);
  const checklistGroups = ['Documents', 'Application Forms', 'Submission'] as const;
  const renewalHistory = licence.renewalHistory ?? [];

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

          {/* Certificate Uploads & Attachments */}
          <Animated.View entering={FadeInDown.delay(200).duration(380).springify()}>
            <SectionHeader title="Certificate Attachments" />

            <View style={styles.uploadRow}>
              <ActionButton
                label="Upload PDF"
                variant="secondary"
                icon={{ ios: 'doc.badge.plus', android: 'upload_file', web: 'upload_file' }}
                onPress={handlePickPdf}
                style={styles.flexBtn}
              />
              <ActionButton
                label="Upload Image"
                variant="secondary"
                icon={{ ios: 'photo.badge.plus', android: 'add_photo_alternate', web: 'add_photo_alternate' }}
                onPress={handlePickImage}
                style={styles.flexBtn}
              />
            </View>

            {uploadError && <Text style={styles.uploadError}>{uploadError}</Text>}

            {attachments.length === 0 ? (
              <AppCard shadow="sm" style={styles.emptyAttachCard}>
                <SymbolView
                  name={{ ios: 'paperclip', android: 'attach_file', web: 'attach_file' } as any}
                  tintColor={theme.textMuted}
                  size={22}
                />
                <Text style={[styles.emptyAttachText, { color: theme.textSecondary }]}>
                  No certificates attached yet. Upload a PDF document or certificate image above.
                </Text>
              </AppCard>
            ) : (
              <View style={styles.attachList}>
                {attachments.map((att) => (
                  <AppCard key={att.id} shadow="sm" style={styles.attachCard}>
                    <View style={styles.attachTop}>
                      <View
                        style={[
                          styles.attachIcon,
                          {
                            backgroundColor:
                              att.type === 'PDF' ? '#FEF2F2' : theme.primarySoft,
                          },
                        ]}>
                        <SymbolView
                          name={
                            (att.type === 'PDF'
                              ? { ios: 'doc.fill', android: 'picture_as_pdf', web: 'picture_as_pdf' }
                              : { ios: 'photo.fill', android: 'image', web: 'image' }) as any
                          }
                          tintColor={att.type === 'PDF' ? '#DC2626' : theme.primary}
                          size={18}
                        />
                      </View>
                      <View style={styles.attachBody}>
                        <Text style={[styles.attachName, { color: theme.text }]} numberOfLines={1}>
                          {att.name}
                        </Text>
                        <Text style={[styles.attachMeta, { color: theme.textMuted }]}>
                          {att.type}
                          {att.size ? ` · ${formatFileSize(att.size)}` : ''} · Added {att.addedAt}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleRemoveAttachment(att.id)}
                        style={[styles.removeBtn, { backgroundColor: '#FEF2F2' }]}
                        hitSlop={6}>
                        <SymbolView
                          name={{ ios: 'trash.fill', android: 'delete', web: 'delete' } as any}
                          tintColor="#DC2626"
                          size={14}
                        />
                      </Pressable>
                    </View>

                    {att.type === 'Image' && att.uri && (
                      <Image
                        source={{ uri: att.uri }}
                        style={styles.previewImage}
                        contentFit="cover"
                      />
                    )}
                  </AppCard>
                ))}
              </View>
            )}
          </Animated.View>

          {/* Renewal Checklist */}
          <Animated.View entering={FadeInDown.delay(230).duration(380).springify()}>
            <SectionHeader
              title="Renewal Checklist"
              actionLabel={`${checklistProgress.done}/${checklistProgress.total} done`}
              onActionPress={() => undefined}
            />
            <AppCard shadow="sm" style={styles.checklistCard}>
              <View style={styles.progressHeader}>
                <Text style={[styles.progressLabel, { color: theme.text }]}>
                  Completion Status
                </Text>
                <Badge
                  label={`${checklistProgress.percent}%`}
                  tone={checklistProgress.percent === 100 ? 'success' : 'primary'}
                />
              </View>
              <View
                style={[styles.progressTrack, { backgroundColor: theme.backgroundElement }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${checklistProgress.percent}%`,
                      backgroundColor:
                        checklistProgress.percent === 100 ? Palette.success : theme.primary,
                    },
                  ]}
                />
              </View>

              {checklistGroups.map((group) => {
                const tasks = checklist.filter((t) => t.group === group);
                return (
                  <View key={group} style={styles.groupBlock}>
                    <Text style={[styles.groupTitle, { color: theme.textSecondary }]}>
                      {group}
                    </Text>
                    {tasks.map((task) => (
                      <Pressable
                        key={task.id}
                        onPress={() => toggleChecklistItem(licence.id, task.id)}
                        style={styles.taskRow}>
                        <View
                          style={[
                            styles.checkbox,
                            {
                              backgroundColor: task.completed ? theme.primary : theme.background,
                              borderColor: task.completed ? theme.primary : theme.border,
                            },
                          ]}>
                          {task.completed && (
                            <SymbolView
                              name={{ ios: 'checkmark', android: 'check', web: 'check' } as any}
                              tintColor={Palette.white}
                              size={12}
                            />
                          )}
                        </View>
                        <Text
                          style={[
                            styles.taskLabel,
                            { color: task.completed ? theme.textMuted : theme.text },
                            task.completed && styles.taskLabelDone,
                          ]}>
                          {task.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                );
              })}
            </AppCard>
          </Animated.View>

          {/* Renewal History */}
          <Animated.View entering={FadeInDown.delay(245).duration(380).springify()}>
            <SectionHeader
              title="Renewal History"
              actionLabel={`${renewalHistory.length} recorded`}
              onActionPress={handleOpenRenew}
            />
            {renewalHistory.length === 0 ? (
              <AppCard shadow="sm" style={styles.emptyAttachCard}>
                <SymbolView
                  name={{ ios: 'clock.arrow.circlepath', android: 'history', web: 'history' } as any}
                  tintColor={theme.textMuted}
                  size={20}
                />
                <Text style={[styles.emptyAttachText, { color: theme.textSecondary }]}>
                  No renewals recorded yet. Previous expiry dates are preserved here after each renewal.
                </Text>
              </AppCard>
            ) : (
              <AppCard shadow="sm" style={styles.historyCard}>
                {renewalHistory.map((entry, idx) => (
                  <View
                    key={entry.id}
                    style={[
                      styles.historyRow,
                      idx > 0 && {
                        borderTopWidth: 1,
                        borderTopColor: theme.border,
                        paddingTop: Spacing.two + 4,
                      },
                    ]}>
                    <View style={[styles.historyIcon, { backgroundColor: Palette.successSoft }]}>
                      <SymbolView
                        name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' } as any}
                        tintColor={Palette.success}
                        size={16}
                      />
                    </View>
                    <View style={styles.historyBody}>
                      <Text style={[styles.historyDates, { color: theme.text }]}>
                        {entry.previousExpiryDate} → {entry.newExpiryDate}
                      </Text>
                      <Text style={[styles.historyMeta, { color: theme.textSecondary }]}>
                        Renewed on {entry.renewedAt}
                      </Text>
                    </View>
                    <Badge label={entry.status} tone="success" />
                  </View>
                ))}
              </AppCard>
            )}
          </Animated.View>

          {/* Actions */}
          <Animated.View
            entering={FadeInDown.delay(260).duration(380).springify()}
            style={styles.actionsWrap}>
            <View style={styles.primaryActions}>
              <ActionButton
                label="Renew Licence"
                variant="secondary"
                icon={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                onPress={handleOpenRenew}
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

      {/* Renew with Custom Expiry Date Modal */}
      <Modal
        visible={renewVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRenewVisible(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setRenewVisible(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: theme.surface }, Shadows.lg]}
            onPress={() => undefined}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Renew Licence</Text>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              Current expiry:{' '}
              <Text style={{ fontWeight: '700', color: theme.text }}>{licence.expiryDate}</Text>.
              This date will be saved to Renewal History.
            </Text>
            <DatePickerField
              label="New Expiry Date"
              value={nextExpiryDate}
              onChange={setNextExpiryDate}
            />
            <View style={styles.modalActions}>
              <ActionButton
                label="Cancel"
                variant="secondary"
                onPress={() => setRenewVisible(false)}
                style={styles.flexBtn}
              />
              <ActionButton
                label="Confirm Renewal"
                variant="primary"
                onPress={handleConfirmRenew}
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
  uploadRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.two + 2,
  },
  uploadError: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: Spacing.two,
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
    gap: Spacing.two + 2,
  },
  attachCard: {
    gap: Spacing.two + 2,
  },
  attachTop: {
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
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: Radii.md,
  },
  checklistCard: {
    gap: Spacing.three,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  progressTrack: {
    height: 8,
    borderRadius: Radii.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radii.full,
  },
  groupBlock: {
    gap: Spacing.two,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
    paddingVertical: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  taskLabelDone: {
    textDecorationLine: 'line-through',
  },
  historyCard: {
    gap: Spacing.two + 4,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
  },
  historyIcon: {
    width: 34,
    height: 34,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBody: {
    flex: 1,
    gap: 2,
  },
  historyDates: {
    fontSize: 13,
    fontWeight: '700',
  },
  historyMeta: {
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
