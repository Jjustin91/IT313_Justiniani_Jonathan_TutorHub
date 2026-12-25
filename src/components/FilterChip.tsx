import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { LIGHT_COLORS } from '@/theme/colors';
import type { ThemeColors } from '@/theme/colors';

export type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  colors?: ThemeColors;
};

function FilterChipComponent({
  label,
  selected,
  onPress,
  colors = LIGHT_COLORS,
}: FilterChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.navy : colors.surface,
          borderColor: selected ? colors.navy : colors.border,
        },
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: selected ? colors.onNavy : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export const FilterChip = React.memo(FilterChipComponent);

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
