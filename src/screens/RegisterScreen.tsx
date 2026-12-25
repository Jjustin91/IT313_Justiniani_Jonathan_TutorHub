import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/context/ThemeContext';
import { useSignUp } from '@/hooks/useAuthActions';
import type { AuthStackParamList } from '@/navigation/types';
import type { RegisterFormErrors } from '@/utils/validation';
import { validateRegisterForm } from '@/utils/validation';

type RegisterScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { colors } = useTheme();
  const signUp = useSignUp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    setAuthError(null);
    setInfoMessage(null);

    const validationErrors = validateRegisterForm(
      email,
      password,
      confirmPassword
    );
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      const result = await signUp.mutateAsync({ email, password });
      if (result.needsEmailConfirmation) {
        setInfoMessage(
          'Account created! Check your email to verify your address, then sign in.'
        );
      }
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Could not create your account. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={[styles.brand, { color: colors.navy }]}>
              Create Account
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Register with your campus email to start booking sessions.
            </Text>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <FormField
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              error={errors.email}
              placeholder="you@ustp.edu.ph"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!signUp.isPending}
              colors={colors}
            />

            <FormField
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              error={errors.password}
              placeholder="At least 6 characters"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!signUp.isPending}
              colors={colors}
            />

            <FormField
              label="Confirm password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errors.confirmPassword) {
                  setErrors((prev) => ({
                    ...prev,
                    confirmPassword: undefined,
                  }));
                }
              }}
              error={errors.confirmPassword}
              placeholder="Re-enter your password"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!signUp.isPending}
              colors={colors}
            />

            {authError ? (
              <View
                style={[
                  styles.banner,
                  {
                    backgroundColor: colors.dangerBg,
                    borderColor: colors.dangerBorder,
                  },
                ]}
              >
                <Text style={[styles.bannerText, { color: colors.danger }]}>
                  {authError}
                </Text>
              </View>
            ) : null}

            {infoMessage ? (
              <View
                style={[
                  styles.banner,
                  {
                    backgroundColor: colors.checkedInBg,
                    borderColor: colors.checkedInText,
                  },
                ]}
              >
                <Text
                  style={[styles.bannerText, { color: colors.checkedInText }]}
                >
                  {infoMessage}
                </Text>
              </View>
            ) : null}

            <PrimaryButton
              title="Register"
              onPress={handleSubmit}
              loading={signUp.isPending}
              disabled={signUp.isPending}
              style={styles.submitButton}
              colors={colors}
            />
          </View>

          <Pressable
            onPress={() => navigation.goBack()}
            disabled={signUp.isPending}
            style={({ pressed }) => [
              styles.linkButton,
              pressed && styles.linkPressed,
            ]}
          >
            <Text style={[styles.linkText, { color: colors.tabActive }]}>
              Already have an account? Log in
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  brand: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 15,
    marginTop: 6,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  banner: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  submitButton: {
    marginTop: 4,
  },
  linkButton: {
    marginTop: 20,
    alignItems: 'center',
    paddingVertical: 8,
  },
  linkPressed: {
    opacity: 0.7,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
