import { WEEKDAY_ORDER } from '@/types/tutoring';
import type { Booking, Day, TutorSession } from '@/types/tutoring';
import { parseTimeToMinutes } from '@/utils/hasConflict';

export const DAY_FULL_NAMES: Record<Day, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
};

export const DAY_PLURAL_NAMES: Record<Day, string> = {
  Mon: 'Mondays',
  Tue: 'Tuesdays',
  Wed: 'Wednesdays',
  Thu: 'Thursdays',
  Fri: 'Fridays',
  Sat: 'Saturdays',
};

export function formatTime12Hour(time24: string): string {
  const [hoursStr, minutesStr = '00'] = time24.split(':');
  const hours24 = Number(hoursStr);
  if (Number.isNaN(hours24)) {
    return time24;
  }
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutesStr} ${period}`;
}

export function formatTimeRange(startTime: string, endTime: string): string {
  const startFormatted = formatTime12Hour(startTime);
  const endFormatted = formatTime12Hour(endTime);
  const [startClock, startPeriod] = startFormatted.split(' ');
  const [endClock, endPeriod] = endFormatted.split(' ');

  if (startPeriod === endPeriod) {
    return `${startClock} – ${endClock} ${endPeriod}`;
  }
  return `${startFormatted} – ${endFormatted}`;
}

export function formatShortSchedule(
  session: Pick<TutorSession, 'day' | 'start_time'>
): string {
  return `${session.day} ${formatTime12Hour(session.start_time)}`;
}

export function formatFullSchedule(
  session: Pick<TutorSession, 'day' | 'start_time' | 'end_time'>
): string {
  return `${DAY_PLURAL_NAMES[session.day]}, ${formatTimeRange(
    session.start_time,
    session.end_time
  )}`;
}

export type BookedSessionItem = {
  booking: Booking;
  session: TutorSession;
};

export type BookingDaySection = {
  day: Day;
  title: string;
  data: BookedSessionItem[];
};

/**
 * Enhancement (F22): Groups a student's bookings by weekday (Mon -> Sat)
 * for display inside a React Native SectionList, sorted chronologically within each day.
 */
export function groupBookingsByDay(
  bookings: readonly Booking[],
  sessions: readonly TutorSession[]
): BookingDaySection[] {
  const sessionById = new Map<number, TutorSession>();
  for (const session of sessions) {
    sessionById.set(session.id, session);
  }

  const buckets = new Map<Day, BookedSessionItem[]>();
  for (const booking of bookings) {
    const session = sessionById.get(booking.session_id);
    if (!session) {
      continue;
    }
    const existing = buckets.get(session.day) ?? [];
    existing.push({ booking, session });
    buckets.set(session.day, existing);
  }

  const sections: BookingDaySection[] = [];
  for (const day of WEEKDAY_ORDER) {
    const items = buckets.get(day);
    if (!items || items.length === 0) {
      continue;
    }

    const sortedItems = [...items].sort(
      (a, b) =>
        parseTimeToMinutes(a.session.start_time) -
        parseTimeToMinutes(b.session.start_time)
    );

    sections.push({
      day,
      title: DAY_FULL_NAMES[day],
      data: sortedItems,
    });
  }

  return sections;
}
