import { useMutation, useQueryClient } from '@tanstack/react-query';

import { BOOKINGS_QUERY_KEY } from '@/hooks/useBookings';
import { createBooking } from '@/services/bookingsApi';

export function useBookSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
    },
  });
}
