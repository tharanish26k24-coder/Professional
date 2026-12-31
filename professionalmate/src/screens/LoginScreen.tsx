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
import { loginUser, validateEmail } from '@/services';

export function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setError(null);
    const nextErrors: { email?: string; password?: string } = {};

    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (!password) nextErrors.password = 'Password is required.';

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await loginUser(email, password);
      if (!result.ok) {
        setError(result.error ?? 'Unable to sign in.');
        return;
      }
      router.replace('/(tabs)');
    } finally {
      setSubmitting(false);
    }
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
            {/* Header */}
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
              <Text style={[styles.title, { color: theme.text }]}>Welcome Back</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                Sign in with your registered ProfessionalMate account.
              </Text>
            </Animated.View>

            {/* Login Card */}
            <Animated.View entering={FadeInDown.delay(90).duration(420).springify()}>
              <AppCard shadow="md" style={styles.card}>
                {error && (
                  <View style={styles.errorBanner}>
                    <SymbolView
                      name={
                        {
                          ios: 'exclamationmark.triangle.fill',
                          android: 'error',
                          web: 'error',
                        } as any
                      }
                      tintColor="#DC2626"
                      size={16}
                    />
                    <Text style={styles.errorBannerText}>{error}</Text>
                  </View>
                )}

                <View style={styles.form}>
                  {/* Email */}
                  <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.text }]}>Email Address</Text>
                    <View
                      style={[
                        styles.inputWrap,
                        {
                          backgroundColor: theme.background,
                          borderColor: fieldErrors.email ? '#DC2626' : theme.border,
                        },
                      ]}>
                      <SymbolView
                        name={{ ios: 'envelope.fill', android: 'mail', web: 'mail' } as any}
                        tintColor={theme.textMuted}
                        size={16}
                      />
                      <TextInput
                        value={email}
                        onChangeText={(text) => {
                          setEmail(text);
                          if (fieldErrors.email) {
                            setFieldErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        placeholder="you@company.com"
                        placeholderTextColor={theme.textMuted}
                        style={[styles.input, { color: theme.text }]}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                    </View>
                    {fieldErrors.email && (
                      <Text style={styles.fieldError}>{fieldErrors.email}</Text>
                    )}
                  </View>

                  {/* Password */}
                  <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.text }]}>Password</Text>
                    <View
                      style={[
                        styles.inputWrap,
                        {
                          backgroundColor: theme.background,
                          borderColor: fieldErrors.password ? '#DC2626' : theme.border,
                        },
                      ]}>
                      <SymbolView
                        name={{ ios: 'lock.fill', android: 'lock', web: 'lock' } as any}
                        tintColor={theme.textMuted}
                        size={16}
                      />
                      <TextInput
                        value={password}
                        onChangeText={(text) => {
                          setPassword(text);
                          if (fieldErrors.password) {
                            setFieldErrors((prev) => ({ ...prev, password: undefined }));
                          }
                        }}
                        placeholder="Enter your password"
                        placeholderTextColor={theme.textMuted}
                        style={[styles.input, { color: theme.text }]}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                      />
                      <Pressable
                        onPress={() => setShowPassword((prev) => !prev)}
                        hitSlop={8}
                        accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}>
                        <SymbolView
                          name={
                            (showPassword
                              ? {
                                  ios: 'eye.slash.fill',
                                  android: 'visibility_off',
                                  web: 'visibility_off',
                                }
                              : {
                                  ios: 'eye.fill',
                                  android: 'visibility',
                                  web: 'visibility',
                                }) as any
                          }
                          tintColor={theme.textSecondary}
                          size={18}
                        />
                      </Pressable>
                    </View>
                    {fieldErrors.password && (
                      <Text style={styles.fieldError}>{fieldErrors.password}</Text>
                    )}
                    <Pressable
                      onPress={() => router.push('/forgot-password')}
                      style={styles.forgotLinkWrap}
                      hitSlop={6}>
                      <Text style={[styles.forgotLink, { color: theme.primary }]}>
                        Forgot Password?
                      </Text>
                    </Pressable>
                  </View>

                  <ActionButton
                    label={submitting ? 'Signing In...' : 'Sign In'}
                    onPress={handleLogin}
                    variant="primary"
                    icon={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                    style={styles.submitBtn}
                  />
                </View>
              </AppCard>
            </Animated.View>

            {/* Footer Link */}
            <Animated.View
              entering={FadeInDown.delay(170).duration(420).springify()}
              style={styles.footerRow}>
              <Text style={[styles.footerText, { color: theme.textSecondary }]}>
                New to ProfessionalMate?
              </Text>
              <Pressable onPress={() => router.push('/register')}>
                <Text style={[styles.footerLink, { color: theme.primary }]}>Create Account</Text>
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
  },
  errorBannerText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
    lineHeight: 18,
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
  fieldError: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '500',
  },
  forgotLinkWrap: {
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  forgotLink: {
    fontSize: 13,
    fontWeight: '600',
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
