import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useSignOut } from '@/hooks/useAuthActions';
import { useBookings } from '@/hooks/useBookings';
import {
  openAppSettings,
  pickProfilePhotoFromLibrary,
  takeProfilePhotoWithCamera,
} from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';

type PermissionBanner = {
  title: string;
  message: string;
  blocked: boolean;
};

export function ProfileScreen() {
  const { user } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const { data: bookings = [] } = useBookings();
  const signOut = useSignOut();

  const userId = user?.id ?? '';
  const photoUri = useProfileStore((state) =>
    userId ? state.photoUriByUserId[userId] ?? null : null
  );
  const setPhotoUri = useProfileStore((state) => state.setPhotoUri);

  const [pickingPhoto, setPickingPhoto] = useState(false);
  const [permissionBanner, setPermissionBanner] =
    useState<PermissionBanner | null>(null);

  const checkedInCount = useMemo(
    () => bookings.filter((item) => item.checked_in).length,
    [bookings]
  );

  const handleChoosePhoto = async () => {
    setPermissionBanner(null);
    setPickingPhoto(true);
    try {
      const result = await pickProfilePhotoFromLibrary();
      if (result.status === 'success' && userId) {
        setPhotoUri(userId, result.uri);
      } else if (result.status === 'denied') {
        setPermissionBanner({
          title: 'Photo library permission',
          message:
            'Denied. Tap Choose photo again to grant access to your photos.',
          blocked: false,
        });
      } else if (result.status === 'blocked') {
        setPermissionBanner({
          title: 'Photo library permission',
          message: 'Blocked. Open Settings to allow photo library access.',
          blocked: true,
        });
      }
    } finally {
      setPickingPhoto(false);
    }
  };

  const handleTakePhoto = async () => {
    setPermissionBanner(null);
    setPickingPhoto(true);
    try {
      const result = await takeProfilePhotoWithCamera();
      if (result.status === 'success' && userId) {
        setPhotoUri(userId, result.uri);
      } else if (result.status === 'denied') {
        setPermissionBanner({
          title: 'Camera permission',
          message:
            'Denied. Tap Take photo again to grant camera access.',
          blocked: false,
        });
      } else if (result.status === 'blocked') {
        setPermissionBanner({
          title: 'Camera permission',
          message: 'Blocked. Open Settings to allow it.',
          blocked: true,
        });
      }
    } finally {
      setPickingPhoto(false);
    }
  };

  const handleLogOut = () => {
    Alert.alert('Log out?', 'You will need to sign in again to see your bookings.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          signOut.mutate();
        },
      },
    ]);
  };

  const bookingsWord = bookings.length === 1 ? 'booking' : 'bookings';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={[styles.avatar, { borderColor: colors.bookedBg }]}
            accessibilityLabel="Student profile photo"
          />
        ) : (
          <View
            style={[
              styles.avatarPlaceholder,
              {
                borderColor: colors.bookedBg,
                backgroundColor: colors.surfaceMuted,
              },
            ]}
          >
            <Text style={[styles.noPhotoText, { color: colors.textMuted }]}>
              No photo
            </Text>
          </View>
        )}

        <Text style={[styles.email, { color: colors.text }]}>
          {user?.email ?? 'Signed-in student'}
        </Text>

        <Text style={[styles.stats, { color: colors.textMuted }]}>
          {bookings.length} {bookingsWord} · {checkedInCount} checked in
        </Text>

        <View style={styles.photoActions}>
          <PrimaryButton
            title="Choose photo"
            onPress={handleChoosePhoto}
            disabled={pickingPhoto}
            style={styles.photoButton}
            colors={colors}
          />
          <PrimaryButton
            title="Take photo"
            variant="secondary"
            onPress={handleTakePhoto}
            disabled={pickingPhoto}
            style={styles.photoButton}
            colors={colors}
          />
        </View>

        {permissionBanner ? (
          <View
            style={[
              styles.permissionCard,
              {
                backgroundColor: permissionBanner.blocked
                  ? colors.dangerBg
                  : colors.warningBg,
                borderColor: permissionBanner.blocked
                  ? colors.dangerBorder
                  : colors.warningBorder,
              },
            ]}
          >
            <Text style={[styles.permissionTitle, { color: colors.textMuted }]}>
              {permissionBanner.title}
            </Text>
            <Text style={[styles.permissionMessage, { color: colors.text }]}>
              {permissionBanner.message}
            </Text>
            {permissionBanner.blocked ? (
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
      </View>

      <View
        style={[
          styles.settingsCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.switchRow}>
          <View style={styles.switchTextGroup}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>
              Dark mode
            </Text>
            <Text
              style={[styles.settingSubtitle, { color: colors.textMuted }]}
            >
              Switch between light and dark appearance
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.navy }}
            thumbColor={isDark ? '#F59E0B' : '#FFFFFF'}
            accessibilityLabel="Toggle dark mode"
          />
        </View>
      </View>

      <PrimaryButton
        title="Log out"
        variant="danger"
        onPress={handleLogOut}
        disabled={signOut.isPending}
        loading={signOut.isPending}
        style={styles.logoutButton}
        colors={colors}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  profileCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 3,
  },
  avatarPlaceholder: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPhotoText: {
    fontSize: 14,
    fontWeight: '600',
  },
  email: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 14,
    textAlign: 'center',
  },
  stats: {
    fontSize: 13,
    marginTop: 4,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 18,
  },
  photoButton: {
    flex: 1,
  },
  permissionCard: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginTop: 16,
    gap: 4,
  },
  permissionTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  permissionMessage: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  settingsButton: {
    marginTop: 8,
  },
  settingsCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  switchTextGroup: {
    flex: 1,
    gap: 2,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  settingSubtitle: {
    fontSize: 13,
  },
  logoutButton: {
    marginTop: 4,
  },
});
