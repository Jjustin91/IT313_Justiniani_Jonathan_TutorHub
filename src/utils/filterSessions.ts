import type { CategoryFilter, TutorSession } from '@/types/tutoring';

/**
 * Filters tutoring sessions by search query (matches subject or tutor, case-insensitive)
 * and selected category chip ('All' matches every category).
 */
export function filterSessions(
  sessions: readonly TutorSession[],
  query: string,
  category: CategoryFilter
): TutorSession[] {
  const normalizedQuery = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory =
      category === 'All' || session.category === category;

    if (!matchesCategory) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const matchesSubject = session.subject
      .toLowerCase()
      .includes(normalizedQuery);
    const matchesTutor = session.tutor.toLowerCase().includes(normalizedQuery);

    return matchesSubject || matchesTutor;
  });
}
