import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ActionButton,
  AppCard,
  Badge,
  FeatureCard,
  SectionHeader,
  StatCard,
} from '@/components';
import {
  BottomTabInset,
  MaxContentWidth,
  Palette,
  Radii,
  Shadows,
  Spacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();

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
          {/* Header Row */}
          <Animated.View
            entering={FadeInDown.duration(420).springify()}
            style={styles.header}>
            <View style={styles.headerText}>
              <Text style={[styles.greeting, { color: theme.textSecondary }]}>
                Welcome back
              </Text>
              <Text style={[styles.brandTitle, { color: theme.text }]}>
                ProfessionalMate
              </Text>
            </View>
            <View
              style={[
                styles.avatarButton,
                { backgroundColor: theme.surface, borderColor: theme.border },
                Shadows.sm,
              ]}>
              <SymbolView
                name={{ ios: 'bell.fill', android: 'notifications', web: 'notifications' } as any}
                tintColor={theme.primary}
                size={20}
              />
            </View>
          </Animated.View>

          {/* Hero Card */}
          <Animated.View entering={FadeInDown.delay(80).duration(450).springify()}>
            <View style={[styles.heroCard, { backgroundColor: theme.primary }, Shadows.lg]}>
              <View style={styles.heroGlow} />
              <View style={styles.heroTopRow}>
                <View style={styles.heroBadge}>
                  <Text style={styles.heroBadgeText}>PRO WORKSPACE</Text>
                </View>
                <SymbolView
                  name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' } as any}
                  tintColor={Palette.blue100}
                  size={20}
                />
              </View>
              <Text style={styles.heroTitle}>
                Organize your work with clarity and speed
              </Text>
              <Text style={styles.heroSubtitle}>
                Manage tasks, connect services, and track progress across every device.
              </Text>
              <View style={styles.heroActions}>
                <ActionButton
                  label="Explore Modules"
                  onPress={() => router.push('/explore')}
                  variant="secondary"
                  icon={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                  style={styles.heroPrimaryBtn}
                />
              </View>
            </View>
          </Animated.View>

          {/* Stats Grid */}
          <Animated.View
            entering={FadeInDown.delay(160).duration(450).springify()}
            style={styles.statsSection}>
            <SectionHeader title="Overview" />
            <View style={styles.statsRow}>
              <StatCard
                label="Active Projects"
                value="12"
                trend="+3 this wk"
                icon={{ ios: 'folder.fill', android: 'folder', web: 'folder' }}
              />
              <StatCard
                label="Tasks Completed"
                value="84%"
                trend="+12%"
                icon={{
                  ios: 'checkmark.circle.fill',
                  android: 'check_circle',
                  web: 'check_circle',
                }}
              />
            </View>
          </Animated.View>

          {/* Highlights / Core Modules */}
          <Animated.View entering={FadeInDown.delay(240).duration(450).springify()}>
            <SectionHeader
              title="Quick Access"
              actionLabel="See all"
              onActionPress={() => router.push('/explore')}
            />
            <View style={styles.cardList}>
              <FeatureCard
                title="Smart Screens"
                description="Clean, responsive layouts organized inside src/screens/."
                tag="UI"
                icon={{
                  ios: 'rectangle.stack.fill',
                  android: 'layers',
                  web: 'layers',
                }}
                onPress={() => router.push('/explore')}
              />
              <FeatureCard
                title="Reusable Components"
                description="Consistent rounded cards, buttons, badges, and shadows."
                tag="Kit"
                icon={{
                  ios: 'square.grid.2x2.fill',
                  android: 'grid_view',
                  web: 'grid_view',
                }}
                onPress={() => router.push('/explore')}
              />
              <FeatureCard
                title="Service Layer"
                description="Typed API client ready for live backend integration."
                icon={{
                  ios: 'network',
                  android: 'cloud',
                  web: 'cloud',
                }}
                onPress={() => router.push('/explore')}
              />
            </View>
          </Animated.View>

          {/* Status Footer Card */}
          <Animated.View entering={FadeInDown.delay(320).duration(450).springify()}>
            <AppCard style={styles.statusCard} shadow="sm">
              <View style={styles.statusRow}>
                <View style={[styles.statusDot, { backgroundColor: theme.success }]} />
                <Text style={[styles.statusTitle, { color: theme.text }]}>
                  System Ready
                </Text>
                <Badge label="v1.0.0" tone="neutral" />
              </View>
              <Text style={[styles.statusDesc, { color: theme.textSecondary }]}>
                Expo Router, TypeScript strict mode, and responsive blue-and-white theming are active across iOS, Android, and Web.
              </Text>
            </AppCard>
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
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
  headerText: {
    gap: 2,
  },
  greeting: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: Radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: Radii.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    overflow: 'hidden',
    position: 'relative',
  },
  heroGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    top: -60,
    right: -40,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.full,
  },
  heroBadgeText: {
    color: Palette.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  heroTitle: {
    color: Palette.white,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 29,
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    color: Palette.blue100,
    fontSize: 14,
    lineHeight: 20,
  },
  heroActions: {
    flexDirection: 'row',
    marginTop: Spacing.one,
  },
  heroPrimaryBtn: {
    backgroundColor: Palette.white,
    borderColor: Palette.white,
  },
  statsSection: {
    gap: Spacing.one,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  cardList: {
    gap: Spacing.two + 4,
  },
  statusCard: {
    gap: Spacing.two,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  statusDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
});
