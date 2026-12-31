import { SymbolView, type SFSymbol } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/components/AppCard';
import { Badge } from '@/components/Badge';
import { Radii, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type FeatureCardProps = {
  title: string;
  description: string;
  tag?: string;
  icon: { ios: SFSymbol; android: string; web: string };
  onPress?: () => void;
};

export function FeatureCard({ title, description, tag, icon, onPress }: FeatureCardProps) {
  const theme = useTheme();

  return (
    <AppCard onPress={onPress} shadow="sm" style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: theme.primarySoft }]}>
        <SymbolView name={icon as any} tintColor={theme.primary} size={22} />
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {title}
          </Text>
          {tag && <Badge label={tag} tone="primary" />}
        </View>
        <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={2}>
          {description}
        </Text>
      </View>
      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' } as any}
        tintColor={theme.textMuted}
        size={16}
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 1,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
  },
});
