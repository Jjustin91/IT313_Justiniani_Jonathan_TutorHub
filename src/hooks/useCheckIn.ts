import { useMutation, useQueryClient } from '@tanstack/react-query';

import { BOOKINGS_QUERY_KEY } from '@/hooks/useBookings';
import { markBookingCheckedIn } from '@/services/bookingsApi';

export function useCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markBookingCheckedIn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
    },
  });
}
