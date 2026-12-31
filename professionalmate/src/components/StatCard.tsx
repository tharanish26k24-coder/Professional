import { SymbolView, type SFSymbol } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/components/AppCard';
import { Badge } from '@/components/Badge';
import { Radii, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type StatCardProps = {
  label: string;
  value: string;
  trend?: string;
  icon: { ios: SFSymbol; android: string; web: string };
};

export function StatCard({ label, value, trend, icon }: StatCardProps) {
  const theme = useTheme();

  return (
    <AppCard style={styles.card} shadow="sm">
      <View style={styles.topRow}>
        <View style={[styles.iconBox, { backgroundColor: theme.primarySoft }]}>
          <SymbolView name={icon as any} tintColor={theme.primary} size={18} />
        </View>
        {trend && <Badge label={trend} tone="success" />}
      </View>
      <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 145,
    gap: Spacing.two,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.one,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
});
