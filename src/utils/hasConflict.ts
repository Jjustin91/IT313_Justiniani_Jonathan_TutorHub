import type { TutorSession } from '@/types/tutoring';

/**
 * Converts a 24-hour 'HH:MM' time string into total minutes since midnight.
 */
export function parseTimeToMinutes(time: string): number {
  const [hoursText, minutesText] = time.split(':');
  const hours = Number(hoursText);
  const minutes = Number(minutesText);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 0;
  }

  return hours * 60 + minutes;
}

/**
 * Checks whether a candidate tutoring session overlaps in time on the same day
 * with any session the student has already booked.
 *
 * Touching times (for example 13:00-14:30 and 14:30-16:00) do not conflict.
 * Returns the first conflicting TutorSession or null if there is no conflict.
 */
export function hasConflict(
  candidate: TutorSession,
  bookedSessions: readonly TutorSession[]
): TutorSession | null {
  const candidateStart = parseTimeToMinutes(candidate.start_time);
  const candidateEnd = parseTimeToMinutes(candidate.end_time);

  for (const booked of bookedSessions) {
    if (booked.id === candidate.id) {
      continue;
    }

    if (booked.day !== candidate.day) {
      continue;
    }

    const bookedStart = parseTimeToMinutes(booked.start_time);
    const bookedEnd = parseTimeToMinutes(booked.end_time);

    if (candidateStart < bookedEnd && candidateEnd > bookedStart) {
      return booked;
    }
  }

  return null;
}
