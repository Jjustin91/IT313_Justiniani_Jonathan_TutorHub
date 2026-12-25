import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/context/AuthContext';
import { fetchBookings } from '@/services/bookingsApi';

export const BOOKINGS_QUERY_KEY = ['bookings'] as const;

export function useBookings() {
  const { session } = useAuth();

  return useQuery({
    queryKey: BOOKINGS_QUERY_KEY,
    queryFn: fetchBookings,
    staleTime: 60 * 1000,
    enabled: Boolean(session),
  });
}
