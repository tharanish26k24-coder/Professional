import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, AppCard, Badge } from '@/components';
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
  getCurrentUser,
  loadLicences,
  logoutUser,
  subscribeToLicenceChanges,
} from '@/services';

export function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [name, setName] = useState('Professional User');
  const [email, setEmail] = useState('Not signed in');
  const [mobile, setMobile] = useState('—');
  const [totalLicences, setTotalLicences] = useState(0);

  const loadData = useCallback(async () => {
    const [user, licences] = await Promise.all([getCurrentUser(), loadLicences()]);
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setMobile(user.mobile);
    }
    setTotalLicences(licences.length);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  useEffect(() => {
    return subscribeToLicenceChanges(loadData);
  }, [loadData]);

  const handleLogout = async () => {
    await logoutUser();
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

          {/* Avatar & Identity Card */}
          <Animated.View entering={FadeInDown.delay(70).duration(380).springify()}>
            <AppCard shadow="md" style={styles.profileCard}>
              <View style={[styles.avatar, { backgroundColor: theme.primary }, Shadows.sm]}>
                <Text style={styles.avatarText}>
                  {name.trim().charAt(0).toUpperCase() || 'P'}
                </Text>
              </View>
              <Text style={[styles.userName, { color: theme.text }]}>{name}</Text>
              <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{email}</Text>
              <Badge label={`${totalLicences} Licences Tracked`} tone="primary" />
            </AppCard>
          </Animated.View>

          {/* Account Details */}
          <Animated.View entering={FadeInDown.delay(140).duration(380).springify()}>
            <AppCard shadow="sm" style={styles.infoCard}>
              <View style={styles.infoRow}>
                <SymbolView
                  name={{ ios: 'envelope.fill', android: 'mail', web: 'mail' } as any}
                  tintColor={theme.primary}
                  size={16}
                />
                <View style={styles.infoText}>
                  <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Email</Text>
                  <Text style={[styles.infoValue, { color: theme.text }]}>{email}</Text>
                </View>
              </View>
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <View style={styles.infoRow}>
                <SymbolView
                  name={{ ios: 'phone.fill', android: 'phone', web: 'phone' } as any}
                  tintColor={theme.primary}
                  size={16}
                />
                <View style={styles.infoText}>
                  <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Mobile</Text>
                  <Text style={[styles.infoValue, { color: theme.text }]}>{mobile}</Text>
                </View>
              </View>
            </AppCard>
          </Animated.View>

          {/* Sign Out */}
          <Animated.View entering={FadeInDown.delay(200).duration(380).springify()}>
            <ActionButton
              label="Sign Out"
              variant="secondary"
              icon={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }}
              onPress={handleLogout}
            />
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
  profileCard: {
    alignItems: 'center',
    paddingVertical: Spacing.four,
    gap: Spacing.two,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  avatarText: {
    color: Palette.white,
    fontSize: 30,
    fontWeight: '800',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 14,
    marginBottom: Spacing.one,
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
  divider: {
    height: 1,
  },
});
