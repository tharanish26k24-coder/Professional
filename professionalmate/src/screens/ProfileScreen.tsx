import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, AppCard, Badge, SectionHeader } from '@/components';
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
  DEFAULT_REMINDER_PREFS,
  getCurrentUser,
  loadLicences,
  loadReminderPrefs,
  logoutUser,
  persistFileUri,
  type ReminderPreferences,
  saveReminderPrefs,
  subscribeToLicenceChanges,
  updateCurrentUserProfile,
} from '@/services';

export function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [name, setName] = useState('Professional User');
  const [email, setEmail] = useState('Not signed in');
  const [mobile, setMobile] = useState('—');
  const [avatarUri, setAvatarUri] = useState<string | undefined>(undefined);
  const [totalLicences, setTotalLicences] = useState(0);
  const [prefs, setPrefs] = useState<ReminderPreferences>(DEFAULT_REMINDER_PREFS);

  // Edit profile modal
  const [editVisible, setEditVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Logout confirmation modal
  const [logoutVisible, setLogoutVisible] = useState(false);

  const loadData = useCallback(async () => {
    const [user, licences, reminderPrefs] = await Promise.all([
      getCurrentUser(),
      loadLicences(),
      loadReminderPrefs(),
    ]);
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setMobile(user.mobile);
      setAvatarUri(user.avatarUri);
    }
    setTotalLicences(licences.length);
    setPrefs(reminderPrefs);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  useEffect(() => {
    return subscribeToLicenceChanges(loadData);
  }, [loadData]);

  const handlePickAvatar = async () => {
    setFeedback(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setFeedback('Media library permission is required to choose a profile image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) return;
    const asset = result.assets[0];
    const storedUri = await persistFileUri(asset.uri, asset.fileName || 'profile-avatar.jpg');
    const updated = await updateCurrentUserProfile({ avatarUri: storedUri });
    if (updated.ok) {
      setAvatarUri(storedUri);
      setFeedback('Profile photo updated.');
    }
  };

  const handleOpenEdit = () => {
    setEditName(name);
    setEditMobile(mobile === '—' ? '' : mobile);
    setEditError(null);
    setEditVisible(true);
  };

  const handleSaveProfile = async () => {
    setEditError(null);
    const result = await updateCurrentUserProfile({
      name: editName,
      mobile: editMobile,
    });
    if (!result.ok) {
      setEditError(result.error ?? 'Could not update profile.');
      return;
    }
    if (result.user) {
      setName(result.user.name);
      setMobile(result.user.mobile);
    }
    setEditVisible(false);
    setFeedback('Profile details updated.');
  };

  const handleToggleReminders = async (enabled: boolean) => {
    const next = { ...prefs, enabled };
    setPrefs(next);
    await saveReminderPrefs(next);
  };

  const handleConfirmLogout = async () => {
    await logoutUser();
    setLogoutVisible(false);
    router.replace('/auth');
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
            <Text style={[styles.title, { color: theme.text }]}>Profile</Text>
          </Animated.View>

          {feedback && (
            <View style={styles.feedbackBanner}>
              <SymbolView
                name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' } as any}
                tintColor={Palette.success}
                size={16}
              />
              <Text style={styles.feedbackText}>{feedback}</Text>
            </View>
          )}

          {/* Profile Header Card */}
          <Animated.View entering={FadeInDown.delay(70).duration(380).springify()}>
            <AppCard shadow="md" style={styles.profileCard}>
              <Pressable onPress={handlePickAvatar} style={styles.avatarWrap}>
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.avatarImage} contentFit="cover" />
                ) : (
                  <View style={[styles.avatar, { backgroundColor: theme.primary }, Shadows.sm]}>
                    <Text style={styles.avatarText}>
                      {name.trim().charAt(0).toUpperCase() || 'P'}
                    </Text>
                  </View>
                )}
                <View style={[styles.cameraBadge, { backgroundColor: theme.primary, borderColor: theme.surface }]}>
                  <SymbolView
                    name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' } as any}
                    tintColor={Palette.white}
                    size={12}
                  />
                </View>
              </Pressable>

              <Text style={[styles.userName, { color: theme.text }]}>{name}</Text>
              <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{email}</Text>
              <Badge label={`${totalLicences} Licences Tracked`} tone="primary" />

              <ActionButton
                label="Edit Profile"
                variant="secondary"
                icon={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                onPress={handleOpenEdit}
                style={styles.editBtn}
              />
            </AppCard>
          </Animated.View>

          {/* Account Details */}
          <Animated.View entering={FadeInDown.delay(130).duration(380).springify()}>
            <SectionHeader title="Account Information" />
            <AppCard shadow="sm" style={styles.infoCard}>
              <InfoRow
                icon={{ ios: 'person.fill', android: 'person', web: 'person' }}
                label="Full Name"
                value={name}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <InfoRow
                icon={{ ios: 'envelope.fill', android: 'mail', web: 'mail' }}
                label="Email Address"
                value={email}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <InfoRow
                icon={{ ios: 'phone.fill', android: 'phone', web: 'phone' }}
                label="Mobile Number"
                value={mobile}
              />
            </AppCard>
          </Animated.View>

          {/* Notification Preferences */}
          <Animated.View entering={FadeInDown.delay(180).duration(380).springify()}>
            <SectionHeader
              title="Notification Preferences"
              actionLabel="Manage"
              onActionPress={() => router.push('/(tabs)/reminders')}
            />
            <AppCard shadow="sm" style={styles.infoCard}>
              <View style={styles.switchRow}>
                <View style={styles.switchText}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    Renewal Reminders
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                    {prefs.enabled
                      ? `Active: ${prefs.leadDays.join(', ')} day alerts`
                      : 'Notifications are currently paused'}
                  </Text>
                </View>
                <Switch
                  value={prefs.enabled}
                  onValueChange={handleToggleReminders}
                  trackColor={{ false: theme.border, true: theme.primary }}
                  thumbColor={Palette.white}
                />
              </View>
            </AppCard>
          </Animated.View>

          {/* Privacy Information */}
          <Animated.View entering={FadeInDown.delay(220).duration(380).springify()}>
            <SectionHeader title="Privacy & Data" />
            <AppCard shadow="sm" style={styles.infoCard}>
              <View style={styles.privacyRow}>
                <SymbolView
                  name={{ ios: 'lock.shield.fill', android: 'security', web: 'security' } as any}
                  tintColor={theme.primary}
                  size={20}
                />
                <Text style={[styles.privacyText, { color: theme.textSecondary }]}>
                  Your account details, licences, renewal history, checklists, and certificate
                  attachments are stored locally on your device using AsyncStorage. No personal
                  data is shared externally.
                </Text>
              </View>
            </AppCard>
          </Animated.View>

          {/* App Details */}
          <Animated.View entering={FadeInDown.delay(260).duration(380).springify()}>
            <SectionHeader title="App Details" />
            <AppCard shadow="sm" style={styles.infoCard}>
              <DetailLine label="App Name" value="ProfessionalMate" />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <DetailLine label="Tagline" value="Never a Renewal" />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <DetailLine label="Version" value="1.0.0" />
            </AppCard>
          </Animated.View>

          {/* Sign Out */}
          <Animated.View entering={FadeInDown.delay(300).duration(380).springify()}>
            <Pressable
              onPress={() => setLogoutVisible(true)}
              style={[styles.logoutBtn, { borderColor: '#FECACA', backgroundColor: '#FEF2F2' }]}>
              <SymbolView
                name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' } as any}
                tintColor="#DC2626"
                size={16}
              />
              <Text style={styles.logoutBtnText}>Sign Out</Text>
            </Pressable>
          </Animated.View>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditVisible(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setEditVisible(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: theme.surface }, Shadows.lg]}
            onPress={() => undefined}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Edit Profile</Text>
            {editError && <Text style={styles.editError}>{editError}</Text>}
            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Full Name"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.modalInput,
                { backgroundColor: theme.background, borderColor: theme.border, color: theme.text },
              ]}
            />
            <TextInput
              value={editMobile}
              onChangeText={setEditMobile}
              placeholder="Mobile Number"
              placeholderTextColor={theme.textMuted}
              keyboardType="phone-pad"
              style={[
                styles.modalInput,
                { backgroundColor: theme.background, borderColor: theme.border, color: theme.text },
              ]}
            />
            <View style={styles.modalActions}>
              <ActionButton
                label="Cancel"
                variant="secondary"
                onPress={() => setEditVisible(false)}
                style={styles.flexBtn}
              />
              <ActionButton
                label="Save Changes"
                variant="primary"
                onPress={handleSaveProfile}
                style={styles.flexBtn}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={logoutVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutVisible(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setLogoutVisible(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: theme.surface }, Shadows.lg]}
            onPress={() => undefined}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Sign Out?</Text>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              You can sign back in anytime using your registered email and password.
            </Text>
            <View style={styles.modalActions}>
              <ActionButton
                label="Cancel"
                variant="secondary"
                onPress={() => setLogoutVisible(false)}
                style={styles.flexBtn}
              />
              <Pressable onPress={handleConfirmLogout} style={styles.confirmLogoutBtn}>
                <Text style={styles.confirmLogoutText}>Sign Out</Text>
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
      <SymbolView name={icon as any} tintColor={theme.primary} size={16} />
      <View style={styles.infoText}>
        <Text style={[styles.infoLabel, { color: theme.textMuted }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: theme.text }]}>{value}</Text>
      </View>
    </View>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.detailLine}>
      <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>{label}</Text>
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
    gap: Spacing.four,
  },
  header: { gap: 4 },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: Palette.successSoft,
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
  },
  feedbackText: {
    color: '#047857',
    fontSize: 13,
    fontWeight: '600',
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: Spacing.four,
    gap: Spacing.two,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: Spacing.one,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 82,
    height: 82,
    borderRadius: Radii.full,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Palette.white,
    fontSize: 32,
    fontWeight: '800',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 14,
    marginBottom: 2,
  },
  editBtn: {
    marginTop: Spacing.one,
  },
  infoCard: {
    gap: Spacing.three,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  infoText: {
    gap: 2,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  switchText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 12,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two + 2,
  },
  privacyText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  detailLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: 13,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  logoutBtnText: {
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
  editError: {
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
  },
  flexBtn: {
    flex: 1,
  },
  confirmLogoutBtn: {
    flex: 1,
    backgroundColor: '#DC2626',
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  confirmLogoutText: {
    color: Palette.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
