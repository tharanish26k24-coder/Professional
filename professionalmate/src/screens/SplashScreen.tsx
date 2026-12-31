import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Palette, Radii, Shadows, Spacing } from '@/constants/theme';

const SPLASH_DURATION_MS = 2600;

export function SplashScreen() {
  const router = useRouter();

  const logoScale = useSharedValue(0.75);
  const logoOpacity = useSharedValue(0);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.35);
  const progressWidth = useSharedValue(0);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    logoScale.value = withSpring(1, { damping: 14, stiffness: 140 });

    ringScale.value = withRepeat(
      withTiming(1.38, { duration: 1600, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
    ringOpacity.value = withRepeat(
      withTiming(0, { duration: 1600, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );

    progressWidth.value = withDelay(
      250,
      withTiming(1, {
        duration: SPLASH_DURATION_MS - 400,
        easing: Easing.inOut(Easing.cubic),
      }),
    );

    const timer = setTimeout(() => {
      router.replace('/auth');
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, [logoOpacity, logoScale, progressWidth, ringOpacity, ringScale, router]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const ringAnimatedStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ scale: ringScale.value }],
  }));

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progressWidth.value * 100)}%`,
  }));

  return (
    <Pressable style={styles.container} onPress={() => router.replace('/auth')}>
      <StatusBar barStyle="light-content" />

      {/* Layered Background Orbs */}
      <View style={styles.orbTopRight} />
      <View style={styles.orbBottomLeft} />
      <View style={styles.orbCenterGlow} />

      {/* Center Brand Content */}
      <View style={styles.centerContent}>
        <View style={styles.logoWrapper}>
          <Animated.View style={[styles.pulseRing, ringAnimatedStyle]} />
          <Animated.View style={[styles.logoBadge, Shadows.lg, logoAnimatedStyle]}>
            <SymbolView
              name={{ ios: 'briefcase.fill', android: 'work', web: 'work' } as any}
              tintColor={Palette.blue600}
              size={46}
            />
          </Animated.View>
        </View>

        <Animated.Text
          entering={FadeInUp.delay(250).duration(550).springify()}
          style={styles.brandName}>
          ProfessionalMate
        </Animated.Text>

        <Animated.View
          entering={FadeInUp.delay(450).duration(550).springify()}
          style={styles.taglinePill}>
          <Text style={styles.taglineText}>Never a Renewal</Text>
        </Animated.View>
      </View>

      {/* Bottom Loading Bar */}
      <Animated.View entering={FadeIn.delay(600).duration(500)} style={styles.footer}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, progressAnimatedStyle]} />
        </View>
        <Text style={styles.footerHint}>Tap anywhere to continue</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.blue900,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  orbTopRight: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: Palette.blue600,
    opacity: 0.35,
    top: -110,
    right: -90,
  },
  orbBottomLeft: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Palette.blue500,
    opacity: 0.25,
    bottom: -100,
    left: -80,
  },
  orbCenterGlow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: Palette.blue500,
    opacity: 0.14,
  },
  centerContent: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  logoWrapper: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  pulseRing: {
    position: 'absolute',
    width: 108,
    height: 108,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: Palette.blue100,
  },
  logoBadge: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    color: Palette.white,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.7,
    textAlign: 'center',
  },
  taglinePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    borderRadius: Radii.full,
  },
  taglineText: {
    color: Palette.blue100,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  footer: {
    position: 'absolute',
    bottom: 52,
    alignItems: 'center',
    gap: Spacing.two + 2,
    width: '100%',
    paddingHorizontal: Spacing.five,
  },
  progressTrack: {
    width: 160,
    height: 4,
    borderRadius: Radii.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radii.full,
    backgroundColor: Palette.white,
  },
  footerHint: {
    color: 'rgba(219, 234, 254, 0.72)',
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});
