import { useMutation, useQueryClient } from '@tanstack/react-query';

import { BOOKINGS_QUERY_KEY } from '@/hooks/useBookings';
import {
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
} from '@/services/authApi';

type Credentials = {
  email: string;
  password: string;
};

export function useSignIn() {
  return useMutation({
    mutationFn: ({ email, password }: Credentials) =>
      signInWithEmail(email, password),
  });
}

export function useSignUp() {
  return useMutation({
    mutationFn: ({ email, password }: Credentials) =>
      signUpWithEmail(email, password),
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOutUser,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: BOOKINGS_QUERY_KEY });
    },
  });
}
