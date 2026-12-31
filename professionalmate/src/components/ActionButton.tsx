import { SymbolView, type SFSymbol } from 'expo-symbols';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Radii, Shadows, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ActionButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: { ios: SFSymbol; android: string; web: string };
  style?: StyleProp<ViewStyle>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  style,
}: ActionButtonProps) {
  const theme = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';

  const backgroundColor = isPrimary
    ? theme.primary
    : isSecondary
      ? theme.primarySoft
      : 'transparent';
  const textColor = isPrimary ? theme.onPrimary : theme.primary;
  const borderColor = isSecondary ? theme.primaryTint : 'transparent';

  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 16, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 16, stiffness: 320 });
      }}
      style={[
        animatedStyle,
        styles.button,
        { backgroundColor, borderColor },
        isPrimary && Shadows.sm,
        style,
      ]}>
      {icon && <SymbolView name={icon as any} tintColor={textColor} size={16} />}
      <Text style={[styles.label, { color: textColor }]} numberOfLines={1}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    minHeight: 46,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: Radii.md,
    borderWidth: 1,
    maxWidth: Platform.OS === 'web' ? 320 : undefined,
    alignSelf: 'stretch',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
