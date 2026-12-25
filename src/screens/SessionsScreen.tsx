import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useMemo } from 'react';
import type { ListRenderItem } from 'react-native';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { FilterChip } from '@/components/FilterChip';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type {
  AppTabParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useFilterStore } from '@/store/useFilterStore';
import { CATEGORIES } from '@/types/tutoring';
import type { TutorSession } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

type SessionsScreenProps = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function SessionsScreen({ navigation }: SessionsScreenProps) {
  const { colors } = useTheme();

  const searchQuery = useFilterStore((state) => state.searchQuery);
  const selectedCategory = useFilterStore((state) => state.selectedCategory);
  const setSearchQuery = useFilterStore((state) => state.setSearchQuery);
  const setSelectedCategory = useFilterStore(
    (state) => state.setSelectedCategory
  );
  const clearFilters = useFilterStore((state) => state.clearFilters);

  const {
    data: sessions = [],
    isLoading,
    isError,
    error,
    isRefetching,
    refetch: refetchSessions,
  } = useSessions();

  const { data: bookings = [], refetch: refetchBookings } = useBookings();

  const bookedSessionIds = useMemo(() => {
    const ids = new Set<number>();
    for (const booking of bookings) {
      ids.add(booking.session_id);
    }
    return ids;
  }, [bookings]);

  const checkedInSessionIds = useMemo(() => {
    const ids = new Set<number>();
    for (const booking of bookings) {
      if (booking.checked_in) {
        ids.add(booking.session_id);
      }
    }
    return ids;
  }, [bookings]);

  const bookedSessions = useMemo(
    () => sessions.filter((session) => bookedSessionIds.has(session.id)),
    [sessions, bookedSessionIds]
  );

  const filteredSessions = useMemo(
    () => filterSessions(sessions, searchQuery, selectedCategory),
    [sessions, searchQuery, selectedCategory]
  );

  const conflictingSessionIds = useMemo(() => {
    const ids = new Set<number>();
    if (bookedSessions.length === 0) {
      return ids;
    }
    for (const session of filteredSessions) {
      if (
        !bookedSessionIds.has(session.id) &&
        hasConflict(session, bookedSessions) !== null
      ) {
        ids.add(session.id);
      }
    }
    return ids;
  }, [filteredSessions, bookedSessions, bookedSessionIds]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== 'All';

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
    (item: TutorSession) => String(item.id),
    []
  );

  const renderItem: ListRenderItem<TutorSession> = useCallback(
    ({ item }) => (
      <SessionCard
        session={item}
        booked={bookedSessionIds.has(item.id)}
        checkedIn={checkedInSessionIds.has(item.id)}
        conflict={conflictingSessionIds.has(item.id)}
        onPress={handleSelectSession}
        colors={colors}
      />
    ),
    [
      bookedSessionIds,
      checkedInSessionIds,
      conflictingSessionIds,
      handleSelectSession,
      colors,
    ]
  );

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          type="loading"
          message="Loading tutoring sessions..."
          colors={colors}
        />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          type="error"
          title="Could not load sessions"
          message={
            error instanceof Error
              ? error.message
              : 'Please check your internet connection and try again.'
          }
          onRetry={handleRefresh}
          colors={colors}
        />
      </View>
    );
  }

  const countLabel =
    filteredSessions.length === 1
      ? '1 session this week'
      : `${filteredSessions.length} sessions this week`;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.controls,
          { backgroundColor: colors.background, borderBottomColor: colors.border },
        ]}
      >
        <View
          style={[
            styles.searchRow,
            { backgroundColor: colors.inputBg, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.textMuted}
            style={styles.searchIcon}
          />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search subject or tutor"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            testID="sessions-search-input"
            style={[styles.searchInput, { color: colors.text }]}
          />
          {hasActiveFilters ? (
            <Pressable
              onPress={clearFilters}
              accessibilityRole="button"
              accessibilityLabel="Clear search and category filters"
              style={({ pressed }) => [
                styles.clearButton,
                { backgroundColor: colors.surfaceMuted },
                pressed && styles.clearPressed,
              ]}
            >
              <Text style={[styles.clearText, { color: colors.tabActive }]}>
                Clear
              </Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((category) => (
            <FilterChip
              key={category}
              label={category}
              selected={selectedCategory === category}
              onPress={() => setSelectedCategory(category)}
              colors={colors}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredSessions}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        refreshing={isRefetching}
        onRefresh={handleRefresh}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={[styles.countHeader, { color: colors.textMuted }]}>
            {countLabel}
          </Text>
        }
        ListEmptyComponent={
          <StatusView
            type="empty"
            message="No sessions match your search."
            colors={colors}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controls: {
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
  },
  clearButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginLeft: 8,
  },
  clearPressed: {
    opacity: 0.75,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '700',
  },
  chipsRow: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  countHeader: {
    fontSize: 13,
    fontWeight: '600',
    marginHorizontal: 18,
    marginTop: 12,
    marginBottom: 4,
  },
});
