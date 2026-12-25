import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import type { TutorSession } from '@/types/tutoring';
import { distanceM } from '@/utils/distance';

const REMINDER_CHANNEL_ID = 'tutorhub-reminders';
export const CHECK_IN_RADIUS_METERS = 200;
export const DEFAULT_REMINDER_DELAY_SECONDS = 5;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export type PhotoActionResult =
  | { status: 'success'; uri: string }
  | { status: 'canceled' }
  | { status: 'denied' }
  | { status: 'blocked' };

export async function pickProfilePhotoFromLibrary(): Promise<PhotoActionResult> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    return permission.canAskAgain ? { status: 'denied' } : { status: 'blocked' };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || result.assets.length === 0) {
    return { status: 'canceled' };
  }

  return { status: 'success', uri: result.assets[0].uri };
}

export async function takeProfilePhotoWithCamera(): Promise<PhotoActionResult> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) {
    return permission.canAskAgain ? { status: 'denied' } : { status: 'blocked' };
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || result.assets.length === 0) {
    return { status: 'canceled' };
  }

  return { status: 'success', uri: result.assets[0].uri };
}

export type LocationCheckResult =
  | { status: 'within_range'; distanceMeters: number }
  | { status: 'too_far'; distanceMeters: number }
  | { status: 'denied' }
  | { status: 'blocked' }
  | { status: 'error'; message: string };

export async function checkSessionCheckInLocation(
  targetLat: number,
  targetLng: number,
  maxMeters: number = CHECK_IN_RADIUS_METERS
): Promise<LocationCheckResult> {
  const permission = await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    return permission.canAskAgain ? { status: 'denied' } : { status: 'blocked' };
  }

  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const meters = Math.round(
      distanceM(
        position.coords.latitude,
        position.coords.longitude,
        targetLat,
        targetLng
      )
    );

    if (meters <= maxMeters) {
      return { status: 'within_range', distanceMeters: meters };
    }

    return { status: 'too_far', distanceMeters: meters };
  } catch {
    return {
      status: 'error',
      message: 'Could not read your current location. Make sure GPS is turned on and try again.',
    };
  }
}

export type ReminderScheduleResult =
  | { status: 'scheduled'; notificationId: string }
  | { status: 'denied' }
  | { status: 'blocked' }
  | { status: 'error'; message: string };

async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: 'Session Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#1B1A6B',
  });
}

export async function scheduleSessionReminder(
  session: TutorSession,
  delaySeconds: number = DEFAULT_REMINDER_DELAY_SECONDS
): Promise<ReminderScheduleResult> {
  const permission = await Notifications.requestPermissionsAsync();

  if (!permission.granted) {
    return permission.canAskAgain ? { status: 'denied' } : { status: 'blocked' };
  }

  try {
    await ensureAndroidNotificationChannel();

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Reminder: ${session.subject}`,
        body: `Your peer tutoring session is in ${session.room} (${session.day} ${session.start_time}–${session.end_time}).`,
        sound: 'default',
        data: { sessionId: session.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: delaySeconds,
        repeats: false,
        channelId: Platform.OS === 'android' ? REMINDER_CHANNEL_ID : undefined,
      },
    });

    return { status: 'scheduled', notificationId };
  } catch {
    return {
      status: 'error',
      message: 'Could not schedule the reminder notification on this device.',
    };
  }
}

export async function cancelSessionReminder(
  notificationId: string
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function openAppSettings(): Promise<void> {
  await Linking.openSettings();
}
