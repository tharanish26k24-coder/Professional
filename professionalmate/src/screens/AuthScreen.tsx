import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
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

import { ActionButton, AppCard } from '@/components';
import {
  MaxContentWidth,
  Palette,
  Radii,
  Shadows,
  Spacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AuthMode = 'signin' | 'signup';

export function AuthScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
            {/* Brand Header */}
            <Animated.View
              entering={FadeInDown.duration(400).springify()}
              style={styles.brandHeader}>
              <View style={[styles.logoBox, { backgroundColor: theme.primary }, Shadows.md]}>
                <SymbolView
                  name={{ ios: 'briefcase.fill', android: 'work', web: 'work' } as any}
                  tintColor={Palette.white}
                  size={28}
                />
              </View>
              <Text style={[styles.title, { color: theme.text }]}>
                {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                {mode === 'signin'
                  ? 'Sign in to continue to ProfessionalMate.'
                  : 'Get started with ProfessionalMate — Never a Renewal.'}
              </Text>
            </Animated.View>

            {/* Auth Card */}
            <Animated.View entering={FadeInDown.delay(100).duration(420).springify()}>
              <AppCard shadow="md" style={styles.card}>
                {/* Mode Toggle */}
                <View style={[styles.segmentWrap, { backgroundColor: theme.backgroundElement }]}>
                  <Pressable
                    onPress={() => setMode('signin')}
                    style={[
                      styles.segmentBtn,
                      mode === 'signin' && { backgroundColor: theme.surface, ...Shadows.sm },
                    ]}>
                    <Text
                      style={[
                        styles.segmentText,
                        {
                          color: mode === 'signin' ? theme.primary : theme.textSecondary,
                        },
                      ]}>
                      Sign In
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setMode('signup')}
                    style={[
                      styles.segmentBtn,
                      mode === 'signup' && { backgroundColor: theme.surface, ...Shadows.sm },
                    ]}>
                    <Text
                      style={[
                        styles.segmentText,
                        {
                          color: mode === 'signup' ? theme.primary : theme.textSecondary,
                        },
                      ]}>
                      Sign Up
                    </Text>
                  </Pressable>
                </View>

                {/* Inputs */}
                <View style={styles.form}>
                  {mode === 'signup' && (
                    <View style={styles.field}>
                      <Text style={[styles.label, { color: theme.text }]}>Full Name</Text>
                      <View
                        style={[
                          styles.inputWrap,
                          {
                            backgroundColor: theme.background,
                            borderColor: theme.border,
                          },
                        ]}>
                        <SymbolView
                          name={{ ios: 'person.fill', android: 'person', web: 'person' } as any}
                          tintColor={theme.textMuted}
                          size={16}
                        />
                        <TextInput
                          value={fullName}
                          onChangeText={setFullName}
                          placeholder="Enter your full name"
                          placeholderTextColor={theme.textMuted}
                          style={[styles.input, { color: theme.text }]}
                          autoCapitalize="words"
                        />
                      </View>
                    </View>
                  )}

                  <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.text }]}>Email Address</Text>
                    <View
                      style={[
                        styles.inputWrap,
                        {
                          backgroundColor: theme.background,
                          borderColor: theme.border,
                        },
                      ]}>
                      <SymbolView
                        name={{ ios: 'envelope.fill', android: 'mail', web: 'mail' } as any}
                        tintColor={theme.textMuted}
                        size={16}
                      />
                      <TextInput
                        value={email}
                        onChangeText={setEmail}
                        placeholder="you@company.com"
                        placeholderTextColor={theme.textMuted}
                        style={[styles.input, { color: theme.text }]}
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />
                    </View>
                  </View>

                  <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.text }]}>Password</Text>
                    <View
                      style={[
                        styles.inputWrap,
                        {
                          backgroundColor: theme.background,
                          borderColor: theme.border,
                        },
                      ]}>
                      <SymbolView
                        name={{ ios: 'lock.fill', android: 'lock', web: 'lock' } as any}
                        tintColor={theme.textMuted}
                        size={16}
                      />
                      <TextInput
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Enter your password"
                        placeholderTextColor={theme.textMuted}
                        style={[styles.input, { color: theme.text }]}
                        secureTextEntry
                      />
                    </View>
                  </View>

                  <ActionButton
                    label={mode === 'signin' ? 'Sign In' : 'Create Account'}
                    onPress={handleSubmit}
                    variant="primary"
                    icon={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                    style={styles.submitBtn}
                  />
                </View>
              </AppCard>
            </Animated.View>

            {/* Footer Link */}
            <Animated.View
              entering={FadeInDown.delay(180).duration(420).springify()}
              style={styles.footerRow}>
              <Text style={[styles.footerText, { color: theme.textSecondary }]}>
                {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}
              </Text>
              <Pressable onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
                <Text style={[styles.footerLink, { color: theme.primary }]}>
                  {mode === 'signin' ? 'Sign Up' : 'Sign In'}
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.five,
  },
  container: {
    width: '100%',
    maxWidth: Math.min(460, MaxContentWidth),
    gap: Spacing.four,
  },
  brandHeader: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  card: {
    gap: Spacing.three,
    padding: Spacing.three + 4,
  },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: Radii.md,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radii.sm,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
  },
  form: {
    gap: Spacing.three,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.three,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 15,
    height: '100%',
  },
  submitBtn: {
    marginTop: Spacing.one,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 14,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
  },
});
