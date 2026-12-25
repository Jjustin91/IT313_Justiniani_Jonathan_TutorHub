import { ensureSupabaseConfigured, supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function fetchSessions(): Promise<TutorSession[]> {
  ensureSupabaseConfigured();

  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw new Error('Could not load tutoring sessions. Check your internet connection and try again.');
  }

  return (data ?? []) as TutorSession[];
}
