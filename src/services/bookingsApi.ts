import { ensureSupabaseConfigured, supabase } from '@/services/supabase';
import type { Booking, CreateBookingInput } from '@/types/tutoring';

/**
 * Fetches bookings for the currently signed-in student.
 * Intentionally does NOT filter by user_id in application code:
 * Supabase Row Level Security enforces `user_id = auth.uid()`.
 */
export async function fetchBookings(): Promise<Booking[]> {
  ensureSupabaseConfigured();

  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('Could not load your bookings. Check your connection and try again.');
  }

  return (data ?? []) as Booking[];
}

export async function createBooking(
  input: CreateBookingInput
): Promise<Booking> {
  ensureSupabaseConfigured();

  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: input.sessionId,
      student_id: input.studentId.trim(),
      topic: input.topic.trim(),
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('You have already booked this tutoring session.');
    }
    throw new Error('Could not complete your booking. Please try again.');
  }

  return data as Booking;
}

export async function deleteBooking(bookingId: number): Promise<void> {
  ensureSupabaseConfigured();

  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  if (error) {
    throw new Error('Could not cancel this booking. Please try again.');
  }
}

export async function markBookingCheckedIn(
  bookingId: number
): Promise<Booking> {
  ensureSupabaseConfigured();

  const { data, error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId)
    .select()
    .single();

  if (error) {
    throw new Error('Could not record your check-in. Please try again.');
  }

  return data as Booking;
}
