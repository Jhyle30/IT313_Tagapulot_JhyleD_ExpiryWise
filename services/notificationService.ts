import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { supabase } from './supabase';
import type { FoodItem } from '../types/food';
import { parseLocalDate } from '../utils/expiration';

export interface ReminderSettings {
  enabled: boolean;
  reminder_days: number;
}

export const defaultReminderSettings: ReminderSettings = {
  enabled: false,
  reminder_days: 3,
};

let notificationSyncQueue: Promise<void> = Promise.resolve();

export async function requestNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelExpiryReminders() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const expiryWiseReminders = scheduled.filter(
    (notification) => notification.content.data?.source === 'expirywise',
  );
  await Promise.all(
    expiryWiseReminders.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(notification.identifier),
    ),
  );
}

export async function scheduleExpiryReminders(foods: FoodItem[], daysBefore: number) {
  await cancelExpiryReminders();
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('expiry-reminders', {
      name: 'Expiration reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const now = new Date();
  for (const food of foods) {
    const triggerDate = parseLocalDate(food.expiration_date);
    triggerDate.setDate(triggerDate.getDate() - daysBefore);
    triggerDate.setHours(9, 0, 0, 0);
    if (triggerDate.getTime() <= now.getTime()) continue;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${food.name} is expiring soon`,
        body: `Use it by ${food.expiration_date}.`,
        data: { source: 'expirywise', foodId: food.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        ...(Platform.OS === 'android' ? { channelId: 'expiry-reminders' } : {}),
      },
    });
  }
}

export function synchronizeExpiryReminders(
  foods: FoodItem[],
  settings: ReminderSettings | undefined,
) {
  const operation = notificationSyncQueue.then(() =>
    settings?.enabled
      ? scheduleExpiryReminders(foods, settings.reminder_days)
      : cancelExpiryReminders(),
  );
  notificationSyncQueue = operation.catch(() => undefined);
  return operation;
}

export async function getReminderSettings(): Promise<ReminderSettings> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error('Please sign in to manage reminders.');

  const { data, error } = await supabase
    .from('notification_settings')
    .select('enabled, reminder_days')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ?? defaultReminderSettings;
}

export async function saveReminderSettings(settings: ReminderSettings) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error('Please sign in to manage reminders.');

  const { error } = await supabase.from('notification_settings').upsert(
    {
      user_id: userId,
      enabled: settings.enabled,
      reminder_days: settings.reminder_days,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (error) throw error;
  return settings;
}
