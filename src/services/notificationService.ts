// ─────────────────────────────────────────────────────────────
//  Local Notification Service
//  Daily health reminders & abnormal-value alerts
// ─────────────────────────────────────────────────────────────

import notifee, {
  AndroidImportance,
  TimestampTrigger,
  TriggerType,
  RepeatFrequency,
} from '@notifee/react-native';
import { NOTIFICATION_IDS } from '../constants';

// ── Channel Setup (Android) ───────────────────────────────────
export const createNotificationChannels = async (): Promise<void> => {
  await notifee.createChannel({
    id: 'health_reminders',
    name: 'Health Reminders',
    importance: AndroidImportance.HIGH,
    vibration: true,
  });

  await notifee.createChannel({
    id: 'health_alerts',
    name: 'Health Alerts',
    importance: AndroidImportance.HIGH,
    vibration: true,
    sound: 'default',
  });
};

// ── Daily Checkup Reminder ────────────────────────────────────
export const scheduleDailyReminder = async (
  hourOfDay = 9,
  minute = 0,
): Promise<void> => {
  await notifee.cancelNotification(NOTIFICATION_IDS.DAILY_REMINDER);

  const now = new Date();
  const triggerDate = new Date();
  triggerDate.setHours(hourOfDay, minute, 0, 0);
  if (triggerDate <= now) {
    // Schedule for tomorrow if time already passed today
    triggerDate.setDate(triggerDate.getDate() + 1);
  }

  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: triggerDate.getTime(),
    repeatFrequency: RepeatFrequency.DAILY,
  };

  await notifee.createTriggerNotification(
    {
      id: NOTIFICATION_IDS.DAILY_REMINDER,
      title: '💓 Daily Health Check',
      body: "It's time for your daily health metrics check-in. Stay on top of your wellbeing!",
      android: { channelId: 'health_reminders', smallIcon: 'ic_launcher' },
      ios: { sound: 'default' },
    },
    trigger,
  );
};

// ── Abnormal Value Alerts ─────────────────────────────────────
export const sendHighHeartRateAlert = async (bpm: number): Promise<void> => {
  await notifee.displayNotification({
    id: NOTIFICATION_IDS.HIGH_HR,
    title: '⚠️ High Heart Rate Detected',
    body: `Your heart rate is ${bpm} BPM, above the normal range. Please rest and stay hydrated.`,
    android: { channelId: 'health_alerts', importance: AndroidImportance.HIGH },
    ios: { sound: 'default' },
  });
};

export const sendFeverAlert = async (tempC: number): Promise<void> => {
  await notifee.displayNotification({
    id: NOTIFICATION_IDS.HIGH_TEMP,
    title: '🌡️ Elevated Temperature',
    body: `Your temperature (${tempC.toFixed(1)}°C) indicates a fever. Rest and stay hydrated.`,
    android: { channelId: 'health_alerts', importance: AndroidImportance.HIGH },
    ios: { sound: 'default' },
  });
};

export const sendHighBPAlert = async (sys: number, dia: number): Promise<void> => {
  await notifee.displayNotification({
    id: NOTIFICATION_IDS.HIGH_BP,
    title: '💊 Estimated BP Elevated',
    body: `Estimated BP ${sys}/${dia} mmHg is above normal. Verify with a clinical device.`,
    android: { channelId: 'health_alerts', importance: AndroidImportance.HIGH },
    ios: { sound: 'default' },
  });
};

// ── Cancel All ────────────────────────────────────────────────
export const cancelAllNotifications = async (): Promise<void> => {
  await notifee.cancelAllNotifications();
};
