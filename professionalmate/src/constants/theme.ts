/**
 * ProfessionalMate Design System
 * Clean blue, white, and light-grey palette with consistent spacing,
 * radii, typography, and cross-platform shadows.
 */

import '@/global.css';

import { Platform, type ViewStyle } from 'react-native';

export const Palette = {
  blue900: '#1E3A8A',
  blue700: '#1D4ED8',
  blue600: '#2563EB',
  blue500: '#3B82F6',
  blue100: '#DBEAFE',
  blue50: '#EFF6FF',
  white: '#FFFFFF',
  slate900: '#0F172A',
  slate700: '#334155',
  slate500: '#64748B',
  slate400: '#94A3B8',
  slate200: '#E2E8F0',
  slate100: '#F1F5F9',
  slate50: '#F8FAFC',
  success: '#10B981',
  successSoft: '#ECFDF5',
  warning: '#F59E0B',
  warningSoft: '#FFFBEB',
} as const;

export const Colors = {
  light: {
    text: Palette.slate900,
    background: Palette.slate50,
    surface: Palette.white,
    backgroundElement: Palette.slate100,
    backgroundSelected: Palette.blue50,
    textSecondary: Palette.slate500,
    textMuted: Palette.slate400,
    border: Palette.slate200,
    primary: Palette.blue600,
    primaryDark: Palette.blue700,
    primaryDeep: Palette.blue900,
    primarySoft: Palette.blue50,
    primaryTint: Palette.blue100,
    onPrimary: Palette.white,
    success: Palette.success,
    successSoft: Palette.successSoft,
  },
  dark: {
    text: '#F8FAFC',
    background: '#0B1220',
    surface: '#111A2E',
    backgroundElement: '#18243E',
    backgroundSelected: '#1E3A8A',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    border: '#1E293B',
    primary: Palette.blue500,
    primaryDark: Palette.blue600,
    primaryDeep: Palette.blue900,
    primarySoft: '#172554',
    primaryTint: '#1E3A8A',
    onPrimary: Palette.white,
    success: Palette.success,
    successSoft: '#064E3B',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif)',
    serif: 'var(--font-serif, Georgia, serif)',
    rounded: 'var(--font-rounded, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)',
    mono: 'var(--font-mono, ui-monospace, SFMono-Regular, monospace)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
} as const;

export const Radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
} as const;

export const Shadows: Record<'sm' | 'md' | 'lg', ViewStyle> = {
  sm: Platform.select<ViewStyle>({
    ios: {
      shadowColor: Palette.slate900,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
    },
    android: { elevation: 2 },
    web: {
      boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
    } as ViewStyle,
    default: {},
  })!,
  md: Platform.select<ViewStyle>({
    ios: {
      shadowColor: Palette.slate900,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
    android: { elevation: 4 },
    web: {
      boxShadow: '0 6px 20px rgba(15, 23, 42, 0.07)',
    } as ViewStyle,
    default: {},
  })!,
  lg: Platform.select<ViewStyle>({
    ios: {
      shadowColor: Palette.blue900,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.16,
      shadowRadius: 24,
    },
    android: { elevation: 8 },
    web: {
      boxShadow: '0 10px 28px rgba(30, 58, 138, 0.16)',
    } as ViewStyle,
    default: {},
  })!,
};

export const BottomTabInset = Platform.select({ ios: 60, android: 80, web: 24 }) ?? 0;
export const MaxContentWidth = 920;
