import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getReminderSettings,
  saveReminderSettings,
  type ReminderSettings,
} from '../services/notificationService';

export const reminderSettingsQueryKey = ['reminder-settings'] as const;

export function useReminderSettings(enabled = true) {
  return useQuery({
    queryKey: reminderSettingsQueryKey,
    queryFn: getReminderSettings,
    enabled,
  });
}

export function useSaveReminderSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: ReminderSettings) => saveReminderSettings(settings),
    onSuccess: (settings) => {
      queryClient.setQueryData(reminderSettingsQueryKey, settings);
    },
  });
}
