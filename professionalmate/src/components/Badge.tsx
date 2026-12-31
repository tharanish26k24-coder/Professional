import { StyleSheet, Text, View } from 'react-native';

import { Radii, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type BadgeProps = {
  label: string;
  tone?: 'primary' | 'success' | 'neutral';
};

export function Badge({ label, tone = 'primary' }: BadgeProps) {
  const theme = useTheme();

  const backgroundColor =
    tone === 'success'
      ? theme.successSoft
      : tone === 'neutral'
        ? theme.backgroundElement
        : theme.primarySoft;

  const textColor =
    tone === 'success'
      ? theme.success
      : tone === 'neutral'
        ? theme.textSecondary
        : theme.primary;

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: Spacing.one,
    borderRadius: Radii.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
