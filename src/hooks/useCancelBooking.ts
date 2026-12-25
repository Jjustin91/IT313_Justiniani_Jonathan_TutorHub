import { useMutation, useQueryClient } from '@tanstack/react-query';

import { BOOKINGS_QUERY_KEY } from '@/hooks/useBookings';
import { deleteBooking } from '@/services/bookingsApi';

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
    },
  });
}
