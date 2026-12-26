import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { useCancelBooking } from '@/hooks/useCancelBooking';
import { useCheckIn } from '@/hooks/useCheckIn';
import { useSessions } from '@/hooks/useSessions';
import type { RootStackParamList } from '@/navigation/types';
import {
  cancelSessionReminder,
  checkSessionCheckInLocation,
  openAppSettings,
  scheduleSessionReminder,
} from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';
import { formatFullSchedule, formatTimeRange } from '@/utils/formatSchedule';
import { hasConflict } from '@/utils/hasConflict';

type SessionDetailsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

type FeedbackBanner = {
  tone: 'info' | 'warning' | 'success' | 'error';
  message: string;
  showOpenSettings?: boolean;
};

export function SessionDetailsScreen({
  navigation,
  route,
}: SessionDetailsScreenProps) {
  const { sessionId } = route.params;
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const { colors } = useTheme();

  const {
    data: sessions = [],
    isLoading: sessionsLoading,
    isError: sessionsError,
    refetch: refetchSessions,
  } = useSessions();
  const { data: bookings = [] } = useBookings();

  const checkInMutation = useCheckIn();
  const cancelBookingMutation = useCancelBooking();

  const reminderId = useProfileStore((state) =>
    userId ? state.remindersByUserId[userId]?.[sessionId] : undefined
  );
  const setReminderId = useProfileStore((state) => state.setReminderId);
  const clearReminderId = useProfileStore((state) => state.clearReminderId);

  const [checkingLocation, setCheckingLocation] = useState(false);
  const [updatingReminder, setUpdatingReminder] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  const session = useMemo(
    () => sessions.find((item) => item.id === sessionId),
    [sessions, sessionId]
  );

  const booking = useMemo(
    () => bookings.find((item) => item.session_id === sessionId),
    [bookings, sessionId]
  );

  const bookedSessions = useMemo(() => {
    const bookedIds = new Set(bookings.map((item) => item.session_id));
    return sessions.filter((item) => bookedIds.has(item.id));
  }, [sessions, bookings]);

  const conflict = useMemo(() => {
    if (!session || booking) {
      return null;
    }
    return hasConflict(session, bookedSessions);
  }, [session, booking, bookedSessions]);

  useLayoutEffect(() => {
    if (session) {
      navigation.setOptions({ title: session.subject });
    }
  }, [navigation, session]);

  if (sessionsLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          type="loading"
          message="Loading session details..."
          colors={colors}
        />
      </View>
    );
  }

  if (sessionsError || !session) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          type="error"
          title="Session unavailable"
          message="We could not find this tutoring session."
          onRetry={() => {
            void refetchSessions();
          }}
          colors={colors}
        />
      </View>
    );
  }

  const initial = session.subject.trim().charAt(0).toUpperCase() || 'T';

  const handleCheckIn = async () => {
    if (!booking || booking.checked_in) {
      return;
    }

    setFeedback(null);
    setCheckingLocation(true);

    try {
      const result = await checkSessionCheckInLocation(
        session.lat,
        session.lng
      );

      switch (result.status) {
        case 'within_range':
          try {
            await checkInMutation.mutateAsync(booking.id);
            setFeedback({
              tone: 'success',
              message: `Checked in! You are ${result.distanceMeters} m from ${session.room}.`,
            });
          } catch (error) {
            setFeedback({
              tone: 'error',
              message:
                error instanceof Error
                  ? error.message
                  : 'Could not save your check-in. Please try again.',
            });
          }
          break;
        case 'too_far':
          setFeedback({
            tone: 'warning',
            message: `You are ${result.distanceMeters} m away. Move within 200 m of ${session.room} to check in.`,
          });
          break;
        case 'denied':
          setFeedback({
            tone: 'warning',
            message:
              'Location permission was denied. Allow location access when prompted to verify you are at the room.',
          });
          break;
        case 'blocked':
          setFeedback({
            tone: 'error',
            message:
              'Location permission is blocked. Open Settings to allow location access for TutorHub.',
            showOpenSettings: true,
          });
          break;
        case 'error':
          setFeedback({
            tone: 'error',
            message: result.message,
          });
          break;
      }
    } finally {
      setCheckingLocation(false);
    }
  };

  const handleToggleReminder = async () => {
    setFeedback(null);
    setUpdatingReminder(true);

    try {
      if (reminderId) {
        try {
          await cancelSessionReminder(reminderId);
        } finally {
          if (userId) {
            clearReminderId(userId, session.id);
          }
        }
        setFeedback({
          tone: 'info',
          message: `Reminder canceled for ${session.subject}.`,
        });
        return;
      }

      const result = await scheduleSessionReminder(session);

      switch (result.status) {
        case 'scheduled':
          if (userId) {
            setReminderId(userId, session.id, result.notificationId);
          }
          setFeedback({
            tone: 'success',
            message: `Reminder set for ${session.subject} (${session.room}). It will trigger in 5 seconds for testing.`,
          });
          break;
        case 'denied':
          setFeedback({
            tone: 'warning',
            message:
              'Notification permission was denied. Allow notifications to receive session reminders.',
          });
          break;
        case 'blocked':
          setFeedback({
            tone: 'error',
            message:
              'Notification permission is blocked. Open Settings to enable notifications for TutorHub.',
            showOpenSettings: true,
          });
          break;
        case 'error':
          setFeedback({
            tone: 'error',
            message: result.message,
          });
          break;
      }
    } finally {
      setUpdatingReminder(false);
    }
  };

  const handleCancelBooking = () => {
    if (!booking) {
      return;
    }

    Alert.alert(
      'Cancel booking?',
      `Are you sure you want to cancel your spot in ${session.subject}?`,
      [
        { text: 'Keep booking', style: 'cancel' },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setFeedback(null);
              try {
                await cancelBookingMutation.mutateAsync(booking.id);
                if (reminderId) {
                  await cancelSessionReminder(reminderId).catch(() => {});
                  if (userId) {
                    clearReminderId(userId, session.id);
                  }
                }
              } catch (error) {
                setFeedback({
                  tone: 'error',
                  message:
                    error instanceof Error
                      ? error.message
                      : 'Could not cancel this booking. Please try again.',
                });
              }
            })();
          },
        },
      ]
    );
  };

  const feedbackStyle = feedback
    ? getFeedbackColors(feedback.tone, colors)
    : null;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.heroBanner, { backgroundColor: session.color }]}>
        <Text style={styles.heroInitial}>{initial}</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.subject, { color: colors.text }]}>
            {session.subject}
          </Text>
          {booking?.checked_in ? (
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: colors.checkedInBg },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={14}
                color={colors.checkedInText}
              />
              <Text
                style={[styles.statusBadgeText, { color: colors.checkedInText }]}
              >
                Checked in
              </Text>
            </View>
          ) : booking ? (
            <View
              style={[styles.statusBadge, { backgroundColor: colors.bookedBg }]}
            >
              <Text
                style={[styles.statusBadgeText, { color: colors.bookedText }]}
              >
                Booked
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {session.category} · {session.seats} seats
        </Text>

        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {session.description}
        </Text>

        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              Tutor
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {session.tutor}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              When
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {formatFullSchedule(session)}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              Where
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {session.room}
            </Text>
          </View>
        </View>

        {booking ? (
          <View style={styles.bookingSection}>
            <Text style={[styles.bookedHeadline, { color: colors.tabActive }]}>
              You booked this session.
            </Text>

            <View
              style={[
                styles.bookingSummary,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.bookingSummaryText,
                  { color: colors.textSecondary },
                ]}
              >
                Student ID: {booking.student_id}
              </Text>
              <Text
                style={[
                  styles.bookingSummaryText,
                  { color: colors.textSecondary },
                ]}
              >
                Topic: {booking.topic}
              </Text>
            </View>

            <View style={styles.actionsRow}>
              <PrimaryButton
                title={booking.checked_in ? 'Checked in' : 'Check in'}
                onPress={handleCheckIn}
                disabled={booking.checked_in || checkingLocation || checkInMutation.isPending}
                loading={checkingLocation || checkInMutation.isPending}
                style={styles.actionButton}
                colors={colors}
              />

              <PrimaryButton
                title={reminderId ? 'Cancel reminder' : 'Remind me'}
                onPress={handleToggleReminder}
                variant={reminderId ? 'secondary' : 'amber'}
                disabled={updatingReminder}
                loading={updatingReminder}
                style={styles.actionButton}
                colors={colors}
              />
            </View>

            {feedback && feedbackStyle ? (
              <View
                style={[
                  styles.feedbackCard,
                  {
                    backgroundColor: feedbackStyle.bg,
                    borderColor: feedbackStyle.border,
                  },
                ]}
              >
                <Text
                  style={[styles.feedbackText, { color: feedbackStyle.text }]}
                >
                  {feedback.message}
                </Text>
                {feedback.showOpenSettings ? (
                  <PrimaryButton
                    title="Open Settings"
                    variant="secondary"
                    onPress={() => {
                      void openAppSettings();
                    }}
                    style={styles.settingsButton}
                    colors={colors}
                  />
                ) : null}
              </View>
            ) : null}

            <PrimaryButton
              title="Cancel booking"
              variant="danger"
              onPress={handleCancelBooking}
              disabled={cancelBookingMutation.isPending}
              loading={cancelBookingMutation.isPending}
              style={styles.cancelButton}
              colors={colors}
            />
          </View>
        ) : (
          <View style={styles.bookingSection}>
            {conflict ? (
              <View
                style={[
                  styles.feedbackCard,
                  {
                    backgroundColor: colors.warningBg,
                    borderColor: colors.warningBorder,
                  },
                ]}
              >
                <Text
                  style={[styles.conflictTitle, { color: colors.warningText }]}
                >
                  Schedule conflict
                </Text>
                <Text
                  style={[styles.feedbackText, { color: colors.warningText }]}
                >
                  Overlaps with {conflict.subject} ({conflict.day}{' '}
                  {formatTimeRange(conflict.start_time, conflict.end_time)}).
                </Text>
              </View>
            ) : null}

            <PrimaryButton
              title="Book this session"
              onPress={() =>
                navigation.navigate('BookSession', { sessionId: session.id })
              }
              colors={colors}
            />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function getFeedbackColors(
  tone: FeedbackBanner['tone'],
  colors: ReturnType<typeof useTheme>['colors']
) {
  switch (tone) {
    case 'success':
      return {
        bg: colors.checkedInBg,
        border: colors.checkedInText,
        text: colors.checkedInText,
      };
    case 'warning':
      return {
        bg: colors.warningBg,
        border: colors.warningBorder,
        text: colors.warningText,
      };
    case 'error':
      return {
        bg: colors.dangerBg,
        border: colors.dangerBorder,
        text: colors.danger,
      };
    case 'info':
    default:
      return {
        bg: colors.surfaceMuted,
        border: colors.border,
        text: colors.textSecondary,
      };
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 32,
  },
  heroBanner: {
    height: 112,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInitial: {
    fontSize: 44,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  subject: {
    flex: 1,
    fontSize: 24,
    fontWeight: '800',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  meta: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginTop: 16,
  },
  infoRow: {
    paddingVertical: 6,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 8,
  },
  bookingSection: {
    marginTop: 20,
    gap: 12,
  },
  bookedHeadline: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  bookingSummary: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  bookingSummaryText: {
    fontSize: 13,
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
  feedbackCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  conflictTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  feedbackText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
  },
  settingsButton: {
    marginTop: 4,
  },
  cancelButton: {
    marginTop: 4,
  },
});
