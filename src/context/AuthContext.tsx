import type { Session, User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { getCurrentSession, subscribeToAuthChanges } from '@/services/authApi';

export type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const previousUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        const currentSession = await getCurrentSession();
        if (active) {
          previousUserIdRef.current = currentSession?.user?.id ?? null;
          setSession(currentSession);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadSession();

    const unsubscribe = subscribeToAuthChanges((nextSession) => {
      const nextUserId = nextSession?.user?.id ?? null;
      if (previousUserIdRef.current !== nextUserId) {
        queryClient.removeQueries({ queryKey: ['bookings'] });
        previousUserIdRef.current = nextUserId;
      }
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
    }),
    [session, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
