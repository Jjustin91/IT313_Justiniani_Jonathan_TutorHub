import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { LIGHT_COLORS } from '@/theme/colors';
import type { ThemeColors } from '@/theme/colors';
import type { TutorSession } from '@/types/tutoring';
import { formatShortSchedule } from '@/utils/formatSchedule';

export type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  checkedIn?: boolean;
  conflict?: boolean;
  onPress: (sessionId: number) => void;
  colors?: ThemeColors;
};

function SessionCardComponent({
  session,
  booked,
  checkedIn = false,
  conflict = false,
  onPress,
  colors = LIGHT_COLORS,
}: SessionCardProps) {
  const initial = session.subject.trim().charAt(0).toUpperCase() || 'T';
  const scheduleLabel = `${session.category} · ${formatShortSchedule(session)}`;

  return (
    <Pressable
      onPress={() => onPress(session.id)}
      accessibilityRole="button"
      accessibilityLabel={`${session.subject}, ${scheduleLabel}`}
      testID={`session-card-${session.id}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
        pressed && styles.cardPressed,
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: session.color }]}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text
            style={[styles.subject, { color: colors.text }]}
            numberOfLines={1}
          >
            {session.subject}
          </Text>

          <View style={styles.badges}>
            {checkedIn ? (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: colors.checkedInBg },
                ]}
              >
                <Text
                  style={[styles.badgeText, { color: colors.checkedInText }]}
                >
                  Checked in
                </Text>
              </View>
            ) : booked ? (
              <View
                style={[styles.badge, { backgroundColor: colors.bookedBg }]}
              >
                <Text style={[styles.badgeText, { color: colors.bookedText }]}>
                  Booked
                </Text>
              </View>
            ) : null}

            {!booked && conflict ? (
              <View
                style={[
                  styles.badge,
                  styles.conflictBadge,
                  {
                    backgroundColor: colors.conflictBg,
                    borderColor: colors.conflictBorder,
                  },
                ]}
              >
                <Text
                  style={[styles.badgeText, { color: colors.conflictText }]}
                >
                  Conflict
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <Text
          style={[styles.meta, { color: colors.textMuted }]}
          numberOfLines={1}
        >
          {scheduleLabel}
        </Text>

        <Text
          style={[styles.description, { color: colors.textSecondary }]}
          numberOfLines={2}
        >
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

export const SessionCard = React.memo(SessionCardComponent);

const cardShadow = Platform.select({
  ios: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  android: {
    elevation: 2,
  },
  default: {},
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    ...cardShadow,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    gap: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subject: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  conflictBadge: {
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  meta: {
    fontSize: 13,
    fontWeight: '500',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
});
