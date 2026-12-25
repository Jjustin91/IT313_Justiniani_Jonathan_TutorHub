import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { LIGHT_COLORS } from '@/theme/colors';
import type { ThemeColors } from '@/theme/colors';

export type PrimaryButtonVariant = 'primary' | 'secondary' | 'amber' | 'danger';

export type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  variant?: PrimaryButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  colors?: ThemeColors;
};

export function PrimaryButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  testID,
  colors = LIGHT_COLORS,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  const palette = getVariantPalette(variant, colors);

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: palette.borderWidth,
        },
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <Text style={[styles.label, { color: palette.text }]}>{title}</Text>
      )}
    </Pressable>
  );
}

function getVariantPalette(variant: PrimaryButtonVariant, colors: ThemeColors) {
  switch (variant) {
    case 'amber':
      return {
        bg: colors.reminderBg,
        border: colors.reminderBg,
        borderWidth: 1,
        text: colors.reminderText,
      };
    case 'secondary':
      return {
        bg: colors.surface,
        border: colors.border,
        borderWidth: 1.5,
        text: colors.text,
      };
    case 'danger':
      return {
        bg: colors.surface,
        border: colors.danger,
        borderWidth: 1.5,
        text: colors.danger,
      };
    case 'primary':
    default:
      return {
        bg: colors.navy,
        border: colors.navy,
        borderWidth: 1,
        text: colors.onNavy,
      };
  }
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.55,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
});
