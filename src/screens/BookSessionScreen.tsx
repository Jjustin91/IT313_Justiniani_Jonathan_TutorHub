import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';
import { useSessions } from '@/hooks/useSessions';
import type { RootStackParamList } from '@/navigation/types';
import { formatFullSchedule, formatTimeRange } from '@/utils/formatSchedule';
import { hasConflict } from '@/utils/hasConflict';
import type { BookingFormErrors } from '@/utils/validation';
import { validateBookingForm } from '@/utils/validation';

type BookSessionScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

export function BookSessionScreen({
  navigation,
  route,
}: BookSessionScreenProps) {
  const { sessionId } = route.params;
  const { colors } = useTheme();

  const { data: sessions = [], isLoading: sessionsLoading } = useSessions();
  const { data: bookings = [] } = useBookings();
  const bookSessionMutation = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const session = useMemo(
    () => sessions.find((item) => item.id === sessionId),
    [sessions, sessionId]
  );

  const existingBooking = useMemo(
    () => bookings.find((item) => item.session_id === sessionId),
    [bookings, sessionId]
  );

  const bookedSessions = useMemo(() => {
    const bookedIds = new Set(bookings.map((item) => item.session_id));
    return sessions.filter((item) => bookedIds.has(item.id));
  }, [sessions, bookings]);

  const conflict = useMemo(() => {
    if (!session) {
      return null;
    }
    return hasConflict(session, bookedSessions);
  }, [session, bookedSessions]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: session ? `Book ${session.subject}` : 'Book Session',
      headerLeft: () => (
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Close booking form"
          hitSlop={10}
          style={styles.closeButton}
        >
          <Ionicons name="close" size={24} color={colors.onNavy} />
        </Pressable>
      ),
    });
  }, [navigation, session, colors.onNavy]);

  if (sessionsLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          type="loading"
          message="Loading session..."
          colors={colors}
        />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          type="error"
          title="Session not found"
          message="This tutoring session could not be loaded."
          onRetry={() => navigation.goBack()}
          retryLabel="Go back"
          colors={colors}
        />
      </View>
    );
  }

  const handleSubmit = async () => {
    setSubmitError(null);

    if (existingBooking) {
      setSubmitError('You have already booked this tutoring session.');
      return;
    }

    const validationErrors = validateBookingForm(studentId, topic);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      await bookSessionMutation.mutateAsync({
        sessionId: session.id,
        studentId,
        topic,
      });
      navigation.goBack();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not save your booking. Please try again.'
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.sessionSummary,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sessionTitle, { color: colors.text }]}>
            {session.subject}
          </Text>
          <Text style={[styles.sessionMeta, { color: colors.textSecondary }]}>
            {formatFullSchedule(session)} · {session.room}
          </Text>
        </View>

        {existingBooking ? (
          <View
            style={[
              styles.banner,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.bannerTitle, { color: colors.text }]}>
              Already booked
            </Text>
            <Text style={[styles.bannerText, { color: colors.textSecondary }]}>
              You have already booked this tutoring session. Go back to check in
              or manage your booking.
            </Text>
          </View>
        ) : null}

        {conflict && !existingBooking ? (
          <View
            style={[
              styles.banner,
              {
                backgroundColor: colors.warningBg,
                borderColor: colors.warningBorder,
              },
            ]}
          >
            <Text style={[styles.bannerTitle, { color: colors.warningText }]}>
              Schedule conflict
            </Text>
            <Text style={[styles.bannerText, { color: colors.warningText }]}>
              You already booked {conflict.subject} on {conflict.day}{' '}
              {formatTimeRange(conflict.start_time, conflict.end_time)}.
            </Text>
          </View>
        ) : null}

        <View
          style={[
            styles.formCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <FormField
            label="Student ID"
            value={studentId}
            onChangeText={(text) => {
              setStudentId(text);
              if (errors.studentId) {
                setErrors((prev) => ({ ...prev, studentId: undefined }));
              }
            }}
            error={errors.studentId}
            placeholder="10-digit ID (e.g. 2023301234)"
            keyboardType="number-pad"
            maxLength={10}
            editable={!bookSessionMutation.isPending && !existingBooking}
            testID="booking-student-id-input"
            colors={colors}
          />

          <FormField
            label="What do you need help with?"
            value={topic}
            onChangeText={(text) => {
              setTopic(text);
              if (errors.topic) {
                setErrors((prev) => ({ ...prev, topic: undefined }));
              }
            }}
            error={errors.topic}
            placeholder="Describe the topic or problem set"
            multiline
            numberOfLines={3}
            editable={!bookSessionMutation.isPending && !existingBooking}
            testID="booking-topic-input"
            colors={colors}
          />

          {submitError ? (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: colors.dangerBg,
                  borderColor: colors.dangerBorder,
                },
              ]}
            >
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {submitError}
              </Text>
            </View>
          ) : null}

          <PrimaryButton
            title={conflict ? 'Book anyway' : 'Confirm booking'}
            onPress={handleSubmit}
            disabled={bookSessionMutation.isPending || Boolean(existingBooking)}
            loading={bookSessionMutation.isPending}
            testID="booking-submit-button"
            colors={colors}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  closeButton: {
    paddingRight: 8,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  sessionSummary: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  sessionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sessionMeta: {
    fontSize: 13,
  },
  banner: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 14,
    gap: 4,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  bannerText: {
    fontSize: 13,
    lineHeight: 19,
  },
  formCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  errorBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
