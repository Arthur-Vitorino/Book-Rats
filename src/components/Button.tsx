import { Animated, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useMemo } from 'react';
import { Colors, Spacing, BorderRadius } from '@/constants/colors';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  style?: any;
}

export function Button({ title, onPress, variant = 'primary', disabled, style }: ButtonProps) {
  const scaleAnim = useMemo(() => new Animated.Value(1), []);

  const handlePress = () => {
    if (disabled || !onPress) return;
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => onPress());
  };

  const base = {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    transform: [{ scale: scaleAnim }],
  };

  const variants: Record<string, any> = {
    primary: { ...base, backgroundColor: Colors.accent },
    secondary: { ...base, backgroundColor: Colors.textSecondary },
    outline: {
      ...base,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: Colors.accent,
    },
  };

  const textVariants: Record<string, any> = {
    primary: { color: Colors.white, fontWeight: '600' as const },
    secondary: { color: Colors.white, fontWeight: '600' as const },
    outline: { color: Colors.accent, fontWeight: '600' as const },
  };

  const selected = variants[variant];
  const selectedText = textVariants[variant];

  return (
    <AnimatedTouchableOpacity
      style={[selected, disabled && { opacity: 0.5 }, style]}
      onPress={handlePress}
      disabled={disabled}
    >
      <Text style={[selectedText, disabled && { opacity: 0.7 }]}>{title}</Text>
    </AnimatedTouchableOpacity>
  );
}

const styles = StyleSheet.create({});