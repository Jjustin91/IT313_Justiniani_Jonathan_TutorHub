import type { TutorSession } from '@/types/tutoring';
import { hasConflict } from '@/utils/hasConflict';

function makeSession(overrides: Partial<TutorSession> & { id: number }): TutorSession {
  return {
    subject: 'Sample Subject',
    tutor: 'Sample Tutor',
    category: 'Programming',
    description: 'Sample description.',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'ICT Building, Lab 2',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
    ...overrides,
  };
}

describe('hasConflict', () => {
  const dataStructures = makeSession({
    id: 1,
    subject: 'Data Structures',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
  });

  const calculus = makeSession({
    id: 2,
    subject: 'Calculus 1',
    category: 'Math',
    day: 'Mon',
    start_time: '15:30',
    end_time: '17:00',
  });

  it('returns the conflicting session when two sessions overlap on the same day', () => {
    const conflict = hasConflict(calculus, [dataStructures]);
    expect(conflict).toEqual(dataStructures);
  });

  it('returns null when sessions only touch at the boundary (13:00-14:30 and 14:30-16:00)', () => {
    const first = makeSession({
      id: 3,
      subject: 'Web Development',
      day: 'Tue',
      start_time: '13:00',
      end_time: '14:30',
    });
    const second = makeSession({
      id: 4,
      subject: 'Database Systems',
      day: 'Tue',
      start_time: '14:30',
      end_time: '16:00',
    });

    expect(hasConflict(second, [first])).toBeNull();
    expect(hasConflict(first, [second])).toBeNull();
  });

  it('returns null when sessions have the same time on different days', () => {
    const tuesdaySameTime = makeSession({
      id: 5,
      subject: 'General Physics',
      day: 'Tue',
      start_time: '15:00',
      end_time: '16:30',
    });

    expect(hasConflict(tuesdaySameTime, [dataStructures])).toBeNull();
  });

  it('returns null when bookedSessions is empty', () => {
    expect(hasConflict(calculus, [])).toBeNull();
  });

  it('ignores comparing a session against itself', () => {
    expect(hasConflict(dataStructures, [dataStructures])).toBeNull();
  });
});
