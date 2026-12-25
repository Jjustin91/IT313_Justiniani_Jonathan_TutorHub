import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { SessionCard } from '@/components/SessionCard';
import type { TutorSession } from '@/types/tutoring';

const SAMPLE_SESSION: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz, BSIT 4',
  category: 'Programming',
  description: 'Linked lists, stacks, queues, and trees, with worked exercises.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

describe('SessionCard', () => {
  it('renders the initial letter, subject, category, schedule, and description', async () => {
    const onPress = jest.fn();
    const { getByText, queryByText } = await render(
      <SessionCard session={SAMPLE_SESSION} booked={false} onPress={onPress} />
    );

    expect(getByText('D')).toBeOnTheScreen();
    expect(getByText('Data Structures')).toBeOnTheScreen();
    expect(getByText('Programming · Mon 3:00 PM')).toBeOnTheScreen();
    expect(
      getByText(
        'Linked lists, stacks, queues, and trees, with worked exercises.'
      )
    ).toBeOnTheScreen();
    expect(queryByText('Booked')).toBeNull();
  });

  it('shows the Booked badge when booked and invokes onPress with the session id', async () => {
    const onPress = jest.fn();
    const { getByText, getByTestId } = await render(
      <SessionCard session={SAMPLE_SESSION} booked onPress={onPress} />
    );

    expect(getByText('Booked')).toBeOnTheScreen();

    await fireEvent.press(getByTestId('session-card-1'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(1);
  });

  it('shows the Conflict label on an unbooked conflicting session', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <SessionCard
        session={SAMPLE_SESSION}
        booked={false}
        conflict
        onPress={onPress}
      />
    );

    expect(getByText('Conflict')).toBeOnTheScreen();
  });

  it('shows Checked in badge when checkedIn is true', async () => {
    const onPress = jest.fn();
    const { getByText, queryByText } = await render(
      <SessionCard
        session={SAMPLE_SESSION}
        booked
        checkedIn
        onPress={onPress}
      />
    );

    expect(getByText('Checked in')).toBeOnTheScreen();
    expect(queryByText('Booked')).toBeNull();
  });
});
