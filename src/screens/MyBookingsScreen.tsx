import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useMemo } from 'react';
import type { SectionListData, SectionListRenderItem } from 'react-native';
import { SectionList, StyleSheet, Text, View } from 'react-native';

import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type {
  AppTabParamList,
  RootStackParamList,
} from '@/navigation/types';
import type {
  BookedSessionItem,
  BookingDaySection,
} from '@/utils/formatSchedule';
import { groupBookingsByDay } from '@/utils/formatSchedule';

type MyBookingsScreenProps = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'MyBookings'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function MyBookingsScreen({ navigation }: MyBookingsScreenProps) {
  const { colors } = useTheme();

  const {
    data: sessions = [],
    isLoading: sessionsLoading,
    isError: sessionsError,
    refetch: refetchSessions,
  } = useSessions();

  const {
    data: bookings = [],
    isLoading: bookingsLoading,
    isError: bookingsError,
    error: bookingsErrObj,
    isRefetching,
    refetch: refetchBookings,
  } = useBookings();

  const sections = useMemo(
    () => groupBookingsByDay(bookings, sessions),
    [bookings, sessions]
  );

  const handleSelectSession = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', { sessionId });
    },
    [navigation]
  );

  const handleRefresh = useCallback(() => {
    void refetchSessions();
    void refetchBookings();
  }, [refetchSessions, refetchBookings]);

  const keyExtractor = useCallback(
    (item: BookedSessionItem) => String(item.booking.id),
    []
  );

  const renderItem: SectionListRenderItem<BookedSessionItem, BookingDaySection> =
    useCallback(
      ({ item }) => (
        <SessionCard
          session={item.session}
          booked
          checkedIn={item.booking.checked_in}
          onPress={handleSelectSession}
          colors={colors}
        />
      ),
      [handleSelectSession, colors]
    );

  const renderSectionHeader = useCallback(
    ({
      section,
    }: {
      section: SectionListData<BookedSessionItem, BookingDaySection>;
    }) => (
      <View
        style={[
          styles.sectionHeader,
          { backgroundColor: colors.background },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {section.title}
        </Text>
        <View
          style={[
            styles.sectionCountBadge,
            { backgroundColor: colors.surfaceMuted },
          ]}
        >
          <Text style={[styles.sectionCountText, { color: colors.tabActive }]}>
            {section.data.length}{' '}
            {section.data.length === 1 ? 'session' : 'sessions'}
          </Text>
        </View>
      </View>
    ),
    [colors]
  );

  if (sessionsLoading || bookingsLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          type="loading"
          message="Loading your bookings..."
          colors={colors}
        />
      </View>
    );
  }

  if (sessionsError || bookingsError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          type="error"
          title="Could not load bookings"
          message={
            bookingsErrObj instanceof Error
              ? bookingsErrObj.message
              : 'Please check your internet connection and try again.'
          }
          onRetry={handleRefresh}
          colors={colors}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SectionList
        sections={sections}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled={false}
        refreshing={isRefetching}
        onRefresh={handleRefresh}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <StatusView
            type="empty"
            title="No bookings yet"
            message="Open any session on the Sessions tab to book your spot."
            colors={colors}
          />
        }
        ListFooterComponent={
          sections.length > 0 ? (
            <Text style={[styles.rlsNote, { color: colors.textMuted }]}>
              Only your own bookings appear here (RLS).
            </Text>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingTop: 8,
    paddingBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  sectionCountBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  sectionCountText: {
    fontSize: 12,
    fontWeight: '600',
  },
  rlsNote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 16,
  },
});
