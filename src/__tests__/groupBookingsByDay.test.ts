import type { Booking, TutorSession } from '@/types/tutoring';
import { groupBookingsByDay } from '@/utils/formatSchedule';

const SESSIONS: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Cruz',
    category: 'Programming',
    description: 'Trees and graphs.',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'ICT Lab 2',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
  },
  {
    id: 2,
    subject: 'Accounting Basics',
    tutor: 'Paolo Tan',
    category: 'Business',
    description: 'Debits and credits.',
    day: 'Fri',
    start_time: '09:00',
    end_time: '10:30',
    room: 'Business Hall 3',
    lat: 8.4531,
    lng: 124.633,
    seats: 6,
    color: '#CA8A04',
  },
  {
    id: 3,
    subject: 'Discrete Math',
    tutor: 'Nina Flores',
    category: 'Math',
    description: 'Logic and proofs.',
    day: 'Fri',
    start_time: '14:00',
    end_time: '15:30',
    room: 'Science Hall 201',
    lat: 8.4549,
    lng: 124.6325,
    seats: 5,
    color: '#DB2777',
  },
];

const BOOKINGS: Booking[] = [
  {
    id: 10,
    user_id: 'user-1',
    session_id: 3,
    student_id: '2023301234',
    topic: 'Proof by induction',
    checked_in: false,
    created_at: '2026-12-18T08:00:00Z',
  },
  {
    id: 11,
    user_id: 'user-1',
    session_id: 2,
    student_id: '2023301234',
    topic: 'Ledger entries',
    checked_in: false,
    created_at: '2026-12-18T09:00:00Z',
  },
  {
    id: 12,
    user_id: 'user-1',
    session_id: 1,
    student_id: '2023301234',
    topic: 'Binary search trees',
    checked_in: true,
    created_at: '2026-12-18T10:00:00Z',
  },
];

describe('groupBookingsByDay', () => {
  it('groups bookings in weekday order and sorts same-day items by start time', () => {
    const sections = groupBookingsByDay(BOOKINGS, SESSIONS);

    expect(sections.map((section) => section.title)).toEqual([
      'Monday',
      'Friday',
    ]);
    expect(sections[0].data.map((item) => item.session.subject)).toEqual([
      'Data Structures',
    ]);
    expect(sections[1].data.map((item) => item.session.subject)).toEqual([
      'Accounting Basics',
      'Discrete Math',
    ]);
  });

  it('returns an empty array when there are no bookings', () => {
    expect(groupBookingsByDay([], SESSIONS)).toEqual([]);
  });
});
