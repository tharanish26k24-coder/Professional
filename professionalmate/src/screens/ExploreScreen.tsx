import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppCard,
  Badge,
  FeatureCard,
  SectionHeader,
} from '@/components';
import {
  BottomTabInset,
  MaxContentWidth,
  Radii,
  Shadows,
  Spacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const CATEGORIES = ['All', 'Screens', 'Components', 'Services', 'Assets'] as const;
type Category = (typeof CATEGORIES)[number];

const MODULES: {
  id: string;
  category: Exclude<Category, 'All'>;
  title: string;
  description: string;
  tag: string;
  icon: { ios: string; android: string; web: string };
}[] = [
  {
    id: '1',
    category: 'Screens',
    title: 'Home Dashboard',
    description: 'Overview hero card, live stats, and quick actions with smooth transitions.',
    tag: 'Screen',
    icon: { ios: 'house.fill', android: 'home', web: 'home' },
  },
  {
    id: '2',
    category: 'Screens',
    title: 'Explore Hub',
    description: 'Filterable directory of architecture modules and UI building blocks.',
    tag: 'Screen',
    icon: { ios: 'safari.fill', android: 'explore', web: 'explore' },
  },
  {
    id: '3',
    category: 'Components',
    title: 'AppCard & Shadows',
    description: 'Rounded cards with subtle elevation and spring press feedback.',
    tag: 'UI',
    icon: { ios: 'square.on.square', android: 'style', web: 'style' },
  },
  {
    id: '4',
    category: 'Components',
    title: 'Buttons & Badges',
    description: 'Accessible action buttons and status pills using the blue/grey palette.',
    tag: 'UI',
    icon: { ios: 'hand.tap.fill', android: 'touch_app', web: 'touch_app' },
  },
  {
    id: '5',
    category: 'Services',
    title: 'API Client',
    description: 'Typed fetch wrapper with timeout support and error handling.',
    tag: 'Core',
    icon: { ios: 'network', android: 'cloud', web: 'cloud' },
  },
  {
    id: '6',
    category: 'Assets',
    title: 'Icons, Fonts & Media',
    description: 'Organized folders for images, custom icons, and typography files.',
    tag: 'Assets',
    icon: { ios: 'photo.fill', android: 'image', web: 'image' },
  },
];

export function ExploreScreen() {
  const theme = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');

  const filteredModules =
    selectedCategory === 'All'
      ? MODULES
      : MODULES.filter((item) => item.category === selectedCategory);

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
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.header}>
            <Badge label="Workspace Architecture" tone="primary" />
            <Text style={[styles.title, { color: theme.text }]}>Explore</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Browse the organized modules powering ProfessionalMate.
            </Text>
          </Animated.View>

          {/* Filter Chips */}
          <Animated.View entering={FadeInDown.delay(80).duration(420).springify()}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}>
              {CATEGORIES.map((category) => {
                const isSelected = category === selectedCategory;
                return (
                  <Pressable
                    key={category}
                    onPress={() => setSelectedCategory(category)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: isSelected ? theme.primary : theme.surface,
                        borderColor: isSelected ? theme.primary : theme.border,
                      },
                      isSelected && Shadows.sm,
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        { color: isSelected ? theme.onPrimary : theme.textSecondary },
                      ]}>
                      {category}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Animated.View>

          {/* Filtered Modules */}
          <Animated.View entering={FadeInDown.delay(150).duration(420).springify()}>
            <SectionHeader
              title={`${selectedCategory} Modules`}
              actionLabel={`${filteredModules.length} items`}
              onActionPress={() => setSelectedCategory('All')}
            />
            <View style={styles.cardList}>
              {filteredModules.map((item) => (
                <FeatureCard
                  key={item.id}
                  title={item.title}
                  description={item.description}
                  tag={item.tag}
                  icon={item.icon as any}
                />
              ))}
            </View>
          </Animated.View>

          {/* Design Tokens Preview Card */}
          <Animated.View entering={FadeInDown.delay(230).duration(420).springify()}>
            <SectionHeader title="Color System" />
            <AppCard style={styles.paletteCard} shadow="sm">
              <View style={styles.swatchRow}>
                <View style={styles.swatchItem}>
                  <View style={[styles.swatch, { backgroundColor: theme.primary }]} />
                  <Text style={[styles.swatchLabel, { color: theme.textSecondary }]}>Blue</Text>
                </View>
                <View style={styles.swatchItem}>
                  <View
                    style={[
                      styles.swatch,
                      { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 },
                    ]}
                  />
                  <Text style={[styles.swatchLabel, { color: theme.textSecondary }]}>White</Text>
                </View>
                <View style={styles.swatchItem}>
                  <View style={[styles.swatch, { backgroundColor: theme.backgroundElement }]} />
                  <Text style={[styles.swatchLabel, { color: theme.textSecondary }]}>
                    Light Grey
                  </Text>
                </View>
                <View style={styles.swatchItem}>
                  <View style={[styles.swatch, { backgroundColor: theme.primarySoft }]} />
                  <Text style={[styles.swatchLabel, { color: theme.textSecondary }]}>
                    Soft Blue
                  </Text>
                </View>
              </View>
              <View style={styles.tipRow}>
                <SymbolView
                  name={{ ios: 'info.circle.fill', android: 'info', web: 'info' } as any}
                  tintColor={theme.primary}
                  size={16}
                />
                <Text style={[styles.tipText, { color: theme.textSecondary }]}>
                  Consistent radii, spacing, and shadows adapt seamlessly to phone, tablet, and web.
                </Text>
              </View>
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
    gap: Spacing.two,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  chipRow: {
    gap: Spacing.two,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 9,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  cardList: {
    gap: Spacing.two + 4,
  },
  paletteCard: {
    gap: Spacing.three,
  },
  swatchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  swatchItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one + 2,
  },
  swatch: {
    width: '100%',
    height: 44,
    borderRadius: Radii.md,
  },
  swatchLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
});
