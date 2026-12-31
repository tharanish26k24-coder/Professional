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

import { ActionButton, AppCard, Badge } from '@/components';
import {
  MaxContentWidth,
  Palette,
  Radii,
  Shadows,
  Spacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  resetPassword,
  validateEmail,
  validatePassword,
  verifyRegisteredEmail,
} from '@/services';

type Step = 'verify' | 'reset';

export function ForgotPasswordScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [step, setStep] = useState<Step>('verify');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleVerifyEmail = async () => {
    setError(null);
    setSuccess(null);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    setSubmitting(true);
    try {
      const result = await verifyRegisteredEmail(email);
      if (!result.ok) {
        setError(result.error ?? 'Email verification failed.');
        return;
      }
      setStep('reset');
      setSuccess('Email verified. Please enter your new password below.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    setError(null);
    setSuccess(null);

    const passwordErr = validatePassword(newPassword);
    if (passwordErr) {
      setError(passwordErr);
      return;
    }
    if (!confirmPassword) {
      setError('Please confirm your new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await resetPassword(email, newPassword, confirmPassword);
      if (!result.ok) {
        setError(result.error ?? 'Could not reset password.');
        return;
      }
      setSuccess('Password updated successfully! Returning to sign in...');
      setTimeout(() => {
        router.replace('/auth');
      }, 900);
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
                  name={{ ios: 'key.fill', android: 'key', web: 'key' } as any}
                  tintColor={Palette.white}
                  size={28}
                />
              </View>
              <Badge
                label={step === 'verify' ? 'Step 1 of 2' : 'Step 2 of 2'}
                tone="primary"
              />
              <Text style={[styles.title, { color: theme.text }]}>
                {step === 'verify' ? 'Forgot Password' : 'Reset Password'}
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                {step === 'verify'
                  ? 'Enter your registered email address to verify your account.'
                  : `Set a new password for ${email.trim().toLowerCase()}.`}
              </Text>
            </Animated.View>

            {/* Card */}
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

                {success && (
                  <View style={styles.successBanner}>
                    <SymbolView
                      name={
                        {
                          ios: 'checkmark.circle.fill',
                          android: 'check_circle',
                          web: 'check_circle',
                        } as any
                      }
                      tintColor={Palette.success}
                      size={16}
                    />
                    <Text style={styles.successBannerText}>{success}</Text>
                  </View>
                )}

                {step === 'verify' ? (
                  <View style={styles.form}>
                    <View style={styles.field}>
                      <Text style={[styles.label, { color: theme.text }]}>Registered Email</Text>
                      <View
                        style={[
                          styles.inputWrap,
                          { backgroundColor: theme.background, borderColor: theme.border },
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
                            if (error) setError(null);
                          }}
                          placeholder="you@company.com"
                          placeholderTextColor={theme.textMuted}
                          style={[styles.input, { color: theme.text }]}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                        />
                      </View>
                    </View>

                    <ActionButton
                      label={submitting ? 'Verifying...' : 'Verify Email'}
                      onPress={handleVerifyEmail}
                      variant="primary"
                      icon={{ ios: 'checkmark.shield.fill', android: 'verified', web: 'verified' }}
                      style={styles.submitBtn}
                    />
                  </View>
                ) : (
                  <View style={styles.form}>
                    <View style={styles.field}>
                      <Text style={[styles.label, { color: theme.text }]}>New Password</Text>
                      <View
                        style={[
                          styles.inputWrap,
                          { backgroundColor: theme.background, borderColor: theme.border },
                        ]}>
                        <SymbolView
                          name={{ ios: 'lock.fill', android: 'lock', web: 'lock' } as any}
                          tintColor={theme.textMuted}
                          size={16}
                        />
                        <TextInput
                          value={newPassword}
                          onChangeText={(text) => {
                            setNewPassword(text);
                            if (error) setError(null);
                          }}
                          placeholder="Minimum 6 characters"
                          placeholderTextColor={theme.textMuted}
                          style={[styles.input, { color: theme.text }]}
                          secureTextEntry={!showNewPassword}
                          autoCapitalize="none"
                        />
                        <Pressable
                          onPress={() => setShowNewPassword((prev) => !prev)}
                          hitSlop={8}>
                          <SymbolView
                            name={
                              (showNewPassword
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
                    </View>

                    <View style={styles.field}>
                      <Text style={[styles.label, { color: theme.text }]}>Confirm Password</Text>
                      <View
                        style={[
                          styles.inputWrap,
                          { backgroundColor: theme.background, borderColor: theme.border },
                        ]}>
                        <SymbolView
                          name={{ ios: 'lock.shield.fill', android: 'lock', web: 'lock' } as any}
                          tintColor={theme.textMuted}
                          size={16}
                        />
                        <TextInput
                          value={confirmPassword}
                          onChangeText={(text) => {
                            setConfirmPassword(text);
                            if (error) setError(null);
                          }}
                          placeholder="Re-enter your new password"
                          placeholderTextColor={theme.textMuted}
                          style={[styles.input, { color: theme.text }]}
                          secureTextEntry={!showConfirmPassword}
                          autoCapitalize="none"
                        />
                        <Pressable
                          onPress={() => setShowConfirmPassword((prev) => !prev)}
                          hitSlop={8}>
                          <SymbolView
                            name={
                              (showConfirmPassword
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
                    </View>

                    <ActionButton
                      label={submitting ? 'Updating...' : 'Reset Password'}
                      onPress={handleResetPassword}
                      variant="primary"
                      icon={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                      style={styles.submitBtn}
                    />
                  </View>
                )}
              </AppCard>
            </Animated.View>

            {/* Back to Login */}
            <Animated.View
              entering={FadeInDown.delay(170).duration(420).springify()}
              style={styles.footerRow}>
              <Pressable
                onPress={() => router.replace('/auth')}
                style={styles.backLink}>
                <SymbolView
                  name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' } as any}
                  tintColor={theme.primary}
                  size={15}
                />
                <Text style={[styles.footerLink, { color: theme.primary }]}>Back to Sign In</Text>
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
  successBanner: {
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
  successBannerText: {
    color: '#047857',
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
  submitBtn: {
    marginTop: Spacing.one,
  },
  footerRow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
  },
});
