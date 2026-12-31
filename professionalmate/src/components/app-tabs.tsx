import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform, StyleSheet, useColorScheme } from 'react-native';

import { Colors, Shadows } from '@/constants/theme';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.label,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          Shadows.md,
        ],
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={
                (focused
                  ? { ios: 'square.grid.2x2.fill', android: 'dashboard', web: 'dashboard' }
                  : { ios: 'square.grid.2x2', android: 'dashboard', web: 'dashboard' }) as any
              }
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="licences"
        options={{
          title: 'My Licences',
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={
                (focused
                  ? { ios: 'doc.text.fill', android: 'description', web: 'description' }
                  : { ios: 'doc.text', android: 'description', web: 'description' }) as any
              }
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="reminders"
        options={{
          title: 'Reminders',
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={
                (focused
                  ? { ios: 'bell.fill', android: 'notifications', web: 'notifications' }
                  : { ios: 'bell', android: 'notifications_none', web: 'notifications_none' }) as any
              }
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={
                (focused
                  ? { ios: 'person.fill', android: 'person', web: 'person' }
                  : { ios: 'person', android: 'person_outline', web: 'person_outline' }) as any
              }
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: Platform.OS === 'ios' ? 84 : 68,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    borderTopWidth: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});
