import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { LIGHT_COLORS } from '@/theme/colors';
import type { ThemeColors } from '@/theme/colors';

export type StatusViewProps = {
  type: 'loading' | 'error' | 'empty';
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  colors?: ThemeColors;
};

export function StatusView({
  type,
  title,
  message,
  onRetry,
  retryLabel = 'Retry',
  colors = LIGHT_COLORS,
}: StatusViewProps) {
  if (type === 'loading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.navy} />
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message ?? 'Loading...'}
        </Text>
      </View>
    );
  }

  const iconName =
    type === 'error' ? 'cloud-offline-outline' : 'calendar-outline';
  const iconColor = type === 'error' ? colors.danger : colors.textMuted;

  return (
    <View style={styles.container}>
      <Ionicons name={iconName} size={42} color={iconColor} />
      {title ? (
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      ) : null}
      {message ? (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      ) : null}
      {type === 'error' && onRetry ? (
        <PrimaryButton
          title={retryLabel}
          onPress={onRetry}
          style={styles.retryButton}
          colors={colors}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 48,
    gap: 10,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 10,
    minWidth: 140,
  },
});
