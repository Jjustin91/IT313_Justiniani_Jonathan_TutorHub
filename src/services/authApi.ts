import type { Session } from '@supabase/supabase-js';

import { ensureSupabaseConfigured, supabase } from '@/services/supabase';

export function mapAuthError(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid_credentials')
  ) {
    return 'Wrong email or password.';
  }

  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in.';
  }

  if (
    lower.includes('user already registered') ||
    lower.includes('already been registered')
  ) {
    return 'An account with this email already exists. Try logging in instead.';
  }

  if (lower.includes('password should be at least')) {
    return 'Password must be at least 6 characters.';
  }

  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Please enter a valid email address.';
  }

  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Wait a moment and try again.';
  }

  if (
    lower.includes('network') ||
    lower.includes('fetch') ||
    lower.includes('failed to fetch')
  ) {
    return 'No internet connection. Check your network and try again.';
  }

  return 'Authentication failed. Please check your details and try again.';
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<Session | null> {
  ensureSupabaseConfigured();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(mapAuthError(error.message));
  }

  return data.session;
}

export type SignUpResult = {
  session: Session | null;
  needsEmailConfirmation: boolean;
};

export async function signUpWithEmail(
  email: string,
  password: string
): Promise<SignUpResult> {
  ensureSupabaseConfigured();

  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(mapAuthError(error.message));
  }

  return {
    session: data.session,
    needsEmailConfirmation: !data.session,
  };
}

export async function signOutUser(): Promise<void> {
  ensureSupabaseConfigured();

  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error('Could not log out right now. Please try again.');
  }
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    return null;
  }
  return data.session;
}

export function subscribeToAuthChanges(
  onChange: (session: Session | null) => void
): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, nextSession) => {
    onChange(nextSession);
  });

  return () => {
    subscription.unsubscribe();
  };
}
