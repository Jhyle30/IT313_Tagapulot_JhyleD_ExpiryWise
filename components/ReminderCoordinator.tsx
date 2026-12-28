import { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useFoods } from '../hooks/useFoods';
import { useReminderSettings } from '../hooks/useReminderSettings';
import { synchronizeExpiryReminders } from '../services/notificationService';
import { isSupabaseConfigured } from '../services/supabase';

export function ReminderCoordinator() {
  const { session, loading: authLoading } = useAuth();
  const enabled = isSupabaseConfigured && Boolean(session) && !authLoading;
  const foodsQuery = useFoods(enabled);
  const settingsQuery = useReminderSettings(enabled);

  useEffect(() => {
    if (authLoading) return;
    if (!session) {
      void synchronizeExpiryReminders([], undefined).catch((error: unknown) => {
        console.error('Unable to cancel reminders on sign out.', error);
      });
      return;
    }
    if (foodsQuery.isLoading || settingsQuery.isLoading) return;
    void synchronizeExpiryReminders(foodsQuery.data ?? [], settingsQuery.data).catch((error: unknown) => {
      console.error('Unable to synchronize expiration reminders.', error);
    });
  }, [
    authLoading,
    session,
    foodsQuery.data,
    foodsQuery.isLoading,
    settingsQuery.data,
    settingsQuery.isLoading,
  ]);

  return null;
}
