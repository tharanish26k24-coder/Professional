import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { LicenceRecord } from '@/types';
import type { ReminderPreferences } from './reminderService';

const ANDROID_CHANNEL_ID = 'licence-renewals';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Licence Renewal Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2563EB',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelAllScheduledReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function scheduleLicenceReminders(
  licences: LicenceRecord[],
  prefs: ReminderPreferences,
): Promise<{ scheduledCount: number; permissionGranted: boolean; message: string }> {
  if (Platform.OS === 'web') {
    return {
      scheduledCount: 0,
      permissionGranted: false,
      message: 'Local notifications are supported on iOS and Android devices.',
    };
  }

  if (!prefs.enabled || prefs.leadDays.length === 0) {
    await cancelAllScheduledReminders();
    return {
      scheduledCount: 0,
      permissionGranted: true,
      message: 'All scheduled renewal notifications have been cancelled.',
    };
  }

  const granted = await requestNotificationPermissions();
  if (!granted) {
    return {
      scheduledCount: 0,
      permissionGranted: false,
      message: 'Notification permission was denied. Enable it in device settings.',
    };
  }

  await cancelAllScheduledReminders();

  const now = new Date();
  let scheduledCount = 0;

  for (const licence of licences) {
    const expiry = new Date(`${licence.expiryDate}T09:00:00`);
    if (Number.isNaN(expiry.getTime())) continue;

    for (const leadDay of prefs.leadDays) {
      const triggerDate = new Date(expiry);
      triggerDate.setDate(triggerDate.getDate() - leadDay);

      if (triggerDate <= now) continue;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Renewal Reminder: ${licence.name}`,
          body: `${licence.category} (#${licence.licenceNumber}) from ${licence.provider} expires on ${licence.expiryDate} (${leadDay} days left).`,
          data: {
            licenceId: licence.id,
            licenceName: licence.name,
            expiryDate: licence.expiryDate,
            leadDay,
          },
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          channelId: Platform.OS === 'android' ? ANDROID_CHANNEL_ID : undefined,
        },
      });

      scheduledCount += 1;
    }
  }

  return {
    scheduledCount,
    permissionGranted: true,
    message:
      scheduledCount > 0
        ? `Scheduled ${scheduledCount} renewal reminder${scheduledCount === 1 ? '' : 's'}.`
        : 'No future reminder dates to schedule.',
  };
}
