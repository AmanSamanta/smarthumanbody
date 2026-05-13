// ─────────────────────────────────────────────────────────────
//  Runtime Permission Helpers
//  Camera, Microphone, Notifications (Android & iOS)
// ─────────────────────────────────────────────────────────────

import { Platform, Alert } from 'react-native';
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  openSettings,
  Permission,
} from 'react-native-permissions';

type PermissionStatus = 'granted' | 'denied' | 'blocked' | 'unavailable';

const handleBlocked = (featureName: string): void => {
  Alert.alert(
    `${featureName} Permission Required`,
    `Please enable ${featureName} access in your device settings to use this feature.`,
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open Settings', onPress: openSettings },
    ],
  );
};

// ── Camera ────────────────────────────────────────────────────
export const requestCameraPermission = async (): Promise<boolean> => {
  const permission: Permission = Platform.select({
    android: PERMISSIONS.ANDROID.CAMERA,
    ios: PERMISSIONS.IOS.CAMERA,
  }) as Permission;

  const status = await check(permission);
  if (status === RESULTS.GRANTED) return true;
  if (status === RESULTS.DENIED) {
    const result = await request(permission);
    return result === RESULTS.GRANTED;
  }
  if (status === RESULTS.BLOCKED) {
    handleBlocked('Camera');
    return false;
  }
  return false;
};

export const checkCameraPermission = async (): Promise<PermissionStatus> => {
  const permission: Permission = Platform.select({
    android: PERMISSIONS.ANDROID.CAMERA,
    ios: PERMISSIONS.IOS.CAMERA,
  }) as Permission;

  const result = await check(permission);
  if (result === RESULTS.GRANTED) return 'granted';
  if (result === RESULTS.BLOCKED) return 'blocked';
  if (result === RESULTS.DENIED) return 'denied';
  return 'unavailable';
};

// ── Notification ──────────────────────────────────────────────
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') {
    const result = await request(PERMISSIONS.IOS.NOTIFICATIONS);
    return result === RESULTS.GRANTED;
  }
  // Android 13+ requires explicit POST_NOTIFICATIONS
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const result = await request(PERMISSIONS.ANDROID.POST_NOTIFICATIONS);
    return result === RESULTS.GRANTED;
  }
  return true; // Android < 13 — always granted
};
