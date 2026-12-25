import React from 'react';
import type { KeyboardTypeOptions, ReturnKeyTypeOptions } from 'react-native';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { LIGHT_COLORS } from '@/theme/colors';
import type { ThemeColors } from '@/theme/colors';

export type FormFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  editable?: boolean;
  maxLength?: number;
  returnKeyType?: ReturnKeyTypeOptions;
  testID?: string;
  colors?: ThemeColors;
};

export function FormField({
  label,
  value,
  onChangeText,
  error,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  autoCorrect = true,
  multiline = false,
  numberOfLines = 1,
  editable = true,
  maxLength,
  returnKeyType,
  testID,
  colors = LIGHT_COLORS,
}: FormFieldProps) {
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        multiline={multiline}
        numberOfLines={numberOfLines}
        editable={editable}
        maxLength={maxLength}
        returnKeyType={returnKeyType}
        testID={testID}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[
          styles.input,
          multiline && styles.multilineInput,
          {
            backgroundColor: colors.inputBg,
            borderColor: hasError ? colors.danger : colors.border,
            color: colors.text,
          },
          !editable && styles.disabledInput,
        ]}
      />
      {hasError ? (
        <Text
          style={[styles.errorText, { color: colors.danger }]}
          accessibilityRole="alert"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  multilineInput: {
    minHeight: 96,
    paddingTop: 12,
  },
  disabledInput: {
    opacity: 0.65,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 5,
  },
});
