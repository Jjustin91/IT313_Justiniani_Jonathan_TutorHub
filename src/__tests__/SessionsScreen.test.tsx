import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';

import { ThemeProvider } from '@/context/ThemeContext';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { fetchBookings } from '@/services/bookingsApi';
import { fetchSessions } from '@/services/sessionsApi';
import { useFilterStore } from '@/store/useFilterStore';
import type { Booking, TutorSession } from '@/types/tutoring';

jest.mock('@/services/sessionsApi', () => ({
  fetchSessions: jest.fn(),
}));

jest.mock('@/services/bookingsApi', () => ({
  fetchBookings: jest.fn(),
}));

jest.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    session: { user: { id: 'student-1', email: 'student@ustp.edu.ph' } },
    user: { id: 'student-1', email: 'student@ustp.edu.ph' },
    loading: false,
  }),
}));

const mockedFetchSessions = jest.mocked(fetchSessions);
const mockedFetchBookings = jest.mocked(fetchBookings);

const MOCK_SESSIONS: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Cruz, BSIT 4',
    category: 'Programming',
    description: 'Linked lists, stacks, queues, and trees.',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'ICT Building, Lab 2',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
  },
  {
    id: 2,
    subject: 'Calculus 1',
    tutor: 'Miguel Santos, BSCE 3',
    category: 'Math',
    description: 'Limits, derivatives, and practice for the long exam.',
    day: 'Mon',
    start_time: '15:30',
    end_time: '17:00',
    room: 'Science Hall, Room 201',
    lat: 8.4549,
    lng: 124.6325,
    seats: 8,
    color: '#7C3AED',
  },
];

const MOCK_BOOKINGS: Booking[] = [
  {
    id: 100,
    user_id: 'student-1',
    session_id: 1,
    student_id: '2023301234',
    topic: 'Linked lists and recursion',
    checked_in: false,
    created_at: '2026-12-18T12:00:00Z',
  },
];

type SessionsScreenNavigationProp = Parameters<
  typeof SessionsScreen
>[0]['navigation'];
type SessionsScreenRouteProp = Parameters<typeof SessionsScreen>[0]['route'];

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useFilterStore.getState().clearFilters();
  });

  it('loads and displays sessions from the service, including Booked and Conflict badges', async () => {
    mockedFetchSessions.mockResolvedValueOnce(MOCK_SESSIONS);
    mockedFetchBookings.mockResolvedValueOnce(MOCK_BOOKINGS);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    });
    const navigation = {
      navigate: jest.fn(),
    } as unknown as SessionsScreenNavigationProp;
    const route = {
      key: 'Sessions-test',
      name: 'Sessions',
      params: undefined,
    } as SessionsScreenRouteProp;

    const { findByText, getByTestId, getByText } = await render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <SessionsScreen navigation={navigation} route={route} />
        </ThemeProvider>
      </QueryClientProvider>
    );

    expect(await findByText('Data Structures')).toBeOnTheScreen();
    expect(getByText('Calculus 1')).toBeOnTheScreen();
    expect(getByText('2 sessions this week')).toBeOnTheScreen();
    expect(await findByText('Booked')).toBeOnTheScreen();
    expect(await findByText('Conflict')).toBeOnTheScreen();

    // Filter with search input and verify empty state message
    await fireEvent.changeText(
      getByTestId('sessions-search-input'),
      'Nonexistent Subject'
    );
    expect(getByText('No sessions match your search.')).toBeOnTheScreen();
  });

  it('renders an error view with Retry when the sessions service fails', async () => {
    mockedFetchSessions
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce(MOCK_SESSIONS);
    mockedFetchBookings.mockResolvedValue([]);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    });
    const navigation = {
      navigate: jest.fn(),
    } as unknown as SessionsScreenNavigationProp;
    const route = {
      key: 'Sessions-test',
      name: 'Sessions',
      params: undefined,
    } as SessionsScreenRouteProp;

    const { findByText } = await render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <SessionsScreen navigation={navigation} route={route} />
        </ThemeProvider>
      </QueryClientProvider>
    );

    expect(await findByText('Could not load sessions')).toBeOnTheScreen();
    expect(await findByText('Network unavailable')).toBeOnTheScreen();

    const retryButton = await findByText('Retry');
    await fireEvent.press(retryButton);

    await waitFor(() => {
      expect(mockedFetchSessions).toHaveBeenCalledTimes(2);
    });
    expect(await findByText('Data Structures')).toBeOnTheScreen();
  });
});
