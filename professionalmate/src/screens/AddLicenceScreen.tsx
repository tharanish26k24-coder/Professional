import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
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
import { DatePickerField } from '@/components/DatePickerField';
import { LICENCE_CATEGORIES } from '@/constants/categories';
import {
  MaxContentWidth,
  Palette,
  Radii,
  Shadows,
  Spacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { addLicence, getLicenceById, updateLicence } from '@/services';

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function nextYearISO(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().split('T')[0];
}

type FieldErrors = {
  name?: string;
  licenceNumber?: string;
  authority?: string;
  category?: string;
  issueDate?: string;
  expiryDate?: string;
};

export function AddLicenceScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const editId = typeof params.id === 'string' ? params.id : undefined;
  const isEditing = Boolean(editId);

  const [name, setName] = useState('');
  const [licenceNumber, setLicenceNumber] = useState('');
  const [authority, setAuthority] = useState('');
  const [category, setCategory] = useState<string>('Professional');
  const [issueDate, setIssueDate] = useState(todayISO());
  const [expiryDate, setExpiryDate] = useState(nextYearISO());
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editId) return;
    let active = true;
    getLicenceById(editId).then((record) => {
      if (!active || !record) return;
      setName(record.name);
      setLicenceNumber(record.licenceNumber);
      setAuthority(record.provider);
      setCategory(record.category);
      if (record.issueDate) setIssueDate(record.issueDate);
      setExpiryDate(record.expiryDate);
    });
    return () => {
      active = false;
    };
  }, [editId]);

  const handleSave = async () => {
    setBannerError(null);
    const errors: FieldErrors = {};

    if (!name.trim()) errors.name = 'Licence name is required.';
    if (!licenceNumber.trim()) errors.licenceNumber = 'Licence number is required.';
    if (!authority.trim()) errors.authority = 'Issuing authority is required.';
    if (!category.trim()) errors.category = 'Please select a category.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(issueDate)) {
      errors.issueDate = 'Select a valid issue date.';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) {
      errors.expiryDate = 'Select a valid expiry date.';
    }
    if (!errors.issueDate && !errors.expiryDate && expiryDate <= issueDate) {
      errors.expiryDate = 'Expiry date must be after the issue date.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setBannerError('Please fix the highlighted fields before saving.');
      return;
    }

    setSubmitting(true);
    try {
      if (editId) {
        await updateLicence(editId, {
          name,
          licenceNumber,
          provider: authority,
          category,
          issueDate,
          expiryDate,
        });
      } else {
        await addLicence({
          name,
          licenceNumber,
          provider: authority,
          category,
          issueDate,
          expiryDate,
        });
      }
      router.back();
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
            <Animated.View entering={FadeInDown.duration(360).springify()} style={styles.header}>
              <Pressable
                onPress={() => router.back()}
                style={[
                  styles.backBtn,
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
              <View style={styles.headerText}>
                <Text style={[styles.title, { color: theme.text }]}>
                  {isEditing ? 'Edit Licence' : 'Add Licence'}
                </Text>
                <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                  {isEditing
                    ? 'Update licence details and save changes locally.'
                    : 'Saved locally and synced with your dashboard.'}
                </Text>
              </View>
            </Animated.View>

            {/* Form Card */}
            <Animated.View entering={FadeInDown.delay(80).duration(400).springify()}>
              <AppCard shadow="md" style={styles.card}>
                {bannerError && (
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
                    <Text style={styles.errorBannerText}>{bannerError}</Text>
                  </View>
                )}

                {/* Licence Name */}
                <View style={styles.field}>
                  <Text style={[styles.label, { color: theme.text }]}>Licence Name</Text>
                  <View
                    style={[
                      styles.inputWrap,
                      {
                        backgroundColor: theme.background,
                        borderColor: fieldErrors.name ? '#DC2626' : theme.border,
                      },
                    ]}>
                    <SymbolView
                      name={{ ios: 'doc.text.fill', android: 'description', web: 'description' } as any}
                      tintColor={theme.textMuted}
                      size={16}
                    />
                    <TextInput
                      value={name}
                      onChangeText={(text) => {
                        setName(text);
                        if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="e.g. Microsoft 365 Business"
                      placeholderTextColor={theme.textMuted}
                      style={[styles.input, { color: theme.text }]}
                    />
                  </View>
                  {fieldErrors.name && <Text style={styles.fieldError}>{fieldErrors.name}</Text>}
                </View>

                {/* Licence Number */}
                <View style={styles.field}>
                  <Text style={[styles.label, { color: theme.text }]}>Licence Number</Text>
                  <View
                    style={[
                      styles.inputWrap,
                      {
                        backgroundColor: theme.background,
                        borderColor: fieldErrors.licenceNumber ? '#DC2626' : theme.border,
                      },
                    ]}>
                    <SymbolView
                      name={{ ios: 'number', android: 'tag', web: 'tag' } as any}
                      tintColor={theme.textMuted}
                      size={16}
                    />
                    <TextInput
                      value={licenceNumber}
                      onChangeText={(text) => {
                        setLicenceNumber(text);
                        if (fieldErrors.licenceNumber) {
                          setFieldErrors((p) => ({ ...p, licenceNumber: undefined }));
                        }
                      }}
                      placeholder="e.g. LIC-2026-8841"
                      placeholderTextColor={theme.textMuted}
                      style={[styles.input, { color: theme.text }]}
                      autoCapitalize="characters"
                    />
                  </View>
                  {fieldErrors.licenceNumber && (
                    <Text style={styles.fieldError}>{fieldErrors.licenceNumber}</Text>
                  )}
                </View>

                {/* Issuing Authority */}
                <View style={styles.field}>
                  <Text style={[styles.label, { color: theme.text }]}>Issuing Authority</Text>
                  <View
                    style={[
                      styles.inputWrap,
                      {
                        backgroundColor: theme.background,
                        borderColor: fieldErrors.authority ? '#DC2626' : theme.border,
                      },
                    ]}>
                    <SymbolView
                      name={{ ios: 'building.2.fill', android: 'business', web: 'business' } as any}
                      tintColor={theme.textMuted}
                      size={16}
                    />
                    <TextInput
                      value={authority}
                      onChangeText={(text) => {
                        setAuthority(text);
                        if (fieldErrors.authority) {
                          setFieldErrors((p) => ({ ...p, authority: undefined }));
                        }
                      }}
                      placeholder="e.g. Microsoft Corp / City Registry"
                      placeholderTextColor={theme.textMuted}
                      style={[styles.input, { color: theme.text }]}
                    />
                  </View>
                  {fieldErrors.authority && (
                    <Text style={styles.fieldError}>{fieldErrors.authority}</Text>
                  )}
                </View>

                {/* Licence Category */}
                <View style={styles.field}>
                  <Text style={[styles.label, { color: theme.text }]}>Licence Category</Text>
                  <View style={styles.chipGrid}>
                    {LICENCE_CATEGORIES.map((cat) => {
                      const selected = category === cat.id;
                      return (
                        <Pressable
                          key={cat.id}
                          onPress={() => {
                            setCategory(cat.id);
                            if (fieldErrors.category) {
                              setFieldErrors((p) => ({ ...p, category: undefined }));
                            }
                          }}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: selected ? theme.primary : cat.softBg,
                              borderColor: selected ? theme.primary : theme.border,
                            },
                          ]}>
                          <SymbolView
                            name={cat.icon as any}
                            tintColor={selected ? Palette.white : cat.color}
                            size={14}
                          />
                          <Text
                            style={[
                              styles.chipText,
                              { color: selected ? Palette.white : theme.text },
                            ]}>
                            {cat.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  {fieldErrors.category && (
                    <Text style={styles.fieldError}>{fieldErrors.category}</Text>
                  )}
                </View>

                {/* Issue & Expiry Dates */}
                <View style={styles.dateRow}>
                  <View style={styles.dateCol}>
                    <DatePickerField
                      label="Issue Date"
                      value={issueDate}
                      onChange={(date) => {
                        setIssueDate(date);
                        if (fieldErrors.issueDate) {
                          setFieldErrors((p) => ({ ...p, issueDate: undefined }));
                        }
                      }}
                      error={fieldErrors.issueDate}
                    />
                  </View>
                  <View style={styles.dateCol}>
                    <DatePickerField
                      label="Expiry Date"
                      value={expiryDate}
                      onChange={(date) => {
                        setExpiryDate(date);
                        if (fieldErrors.expiryDate) {
                          setFieldErrors((p) => ({ ...p, expiryDate: undefined }));
                        }
                      }}
                      error={fieldErrors.expiryDate}
                    />
                  </View>
                </View>

                <View style={styles.actions}>
                  <ActionButton
                    label="Cancel"
                    variant="secondary"
                    onPress={() => router.back()}
                    style={styles.actionBtn}
                  />
                  <ActionButton
                    label={
                      submitting
                        ? 'Saving...'
                        : isEditing
                          ? 'Update Licence'
                          : 'Save Licence'
                    }
                    variant="primary"
                    icon={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
                    onPress={handleSave}
                    style={styles.actionBtn}
                  />
                </View>
              </AppCard>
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
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
  },
  container: {
    width: '100%',
    maxWidth: Math.min(560, MaxContentWidth),
    gap: Spacing.three + 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: Radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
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
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two + 2,
  },
  dateCol: {
    flex: 1,
    minWidth: 150,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  actionBtn: {
    flex: 1,
  },
});
