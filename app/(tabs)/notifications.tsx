import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFoods } from '../../hooks/useFoods';
import { useReminderSettings, useSaveReminderSettings } from '../../hooks/useReminderSettings';
import { isSupabaseConfigured } from '../../services/supabase';
import {
  requestNotificationPermission,
  type ReminderSettings,
} from '../../services/notificationService';
import { getExpirationStatus } from '../../utils/expiration';

const REMINDER_DAY_OPTIONS = [1, 3, 7] as const;

export default function NotificationsScreen() {
  const foodsQuery = useFoods(isSupabaseConfigured);
  const settingsQuery = useReminderSettings(isSupabaseConfigured);
  const saveSettings = useSaveReminderSettings();
  const [permissionPending, setPermissionPending] = useState(false);
  const settings = settingsQuery.data ?? { enabled: false, reminder_days: 3 };
  const expiring = (foodsQuery.data ?? []).filter(
    (item) => getExpirationStatus(item.expiration_date) !== 'Fresh',
  );

  const save = async (next: ReminderSettings) => {
    try {
      await saveSettings.mutateAsync(next);
    } catch (error) {
      Alert.alert('Could not update reminders', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const toggleReminders = async (enabled: boolean) => {
    if (enabled) {
      setPermissionPending(true);
      try {
        const granted = await requestNotificationPermission();
        if (!granted) {
          Alert.alert('Notifications are off', 'Allow notifications in your device settings to receive expiration reminders.');
          return;
        }
      } catch (error) {
        Alert.alert('Permission request failed', error instanceof Error ? error.message : 'Please try again.');
        return;
      } finally {
        setPermissionPending(false);
      }
    }
    await save({ ...settings, enabled });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Reminders</Text>
        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.flex}>
              <Text style={styles.cardTitle}>Expiration notifications</Text>
              <Text style={styles.cardBody}>Get a local reminder before food expires.</Text>
            </View>
            <Switch
              value={settings.enabled}
              disabled={!isSupabaseConfigured || permissionPending || saveSettings.isPending}
              onValueChange={(value) => void toggleReminders(value)}
              trackColor={{ false: '#D5DBD3', true: '#A8C8AE' }}
              thumbColor={settings.enabled ? '#315F43' : '#F4F4F4'}
            />
          </View>
          <Text style={styles.optionTitle}>Remind me</Text>
          <View style={styles.options}>
            {REMINDER_DAY_OPTIONS.map((days) => (
              <Pressable
                key={days}
                disabled={!settings.enabled || saveSettings.isPending}
                onPress={() => void save({ ...settings, reminder_days: days })}
                style={[
                  styles.option,
                  settings.reminder_days === days && styles.optionActive,
                  !settings.enabled && styles.optionDisabled,
                ]}
              >
                <Text style={[styles.optionText, settings.reminder_days === days && styles.optionTextActive]}>
                  {days} day{days > 1 ? 's' : ''}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.footnote}>
            Reminders are scheduled on this device. Keep the app installed to receive them.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Needs attention</Text>
        {foodsQuery.isLoading || settingsQuery.isLoading ? (
          <Text style={styles.stateText}>Loading expiration list…</Text>
        ) : foodsQuery.isError || settingsQuery.isError ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Could not load reminders</Text>
            <Text style={styles.emptyBody}>Check your connection and refresh.</Text>
          </View>
        ) : expiring.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Nothing needs attention</Text>
            <Text style={styles.emptyBody}>Expiring and expired items will appear here.</Text>
          </View>
        ) : expiring.map((item) => (
          <View key={item.id} style={styles.itemCard}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardBody}>
              {getExpirationStatus(item.expiration_date)} · Expires {item.expiration_date}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED' },
  content: { paddingHorizontal: 18, paddingBottom: 36 },
  title: { color: '#20382A', fontSize: 28, fontWeight: '800', marginTop: 8, marginBottom: 16 },
  settingsCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18 },
  settingRow: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  cardTitle: { color: '#20382A', fontSize: 16, fontWeight: '800' },
  cardBody: { color: '#68736C', marginTop: 5, lineHeight: 19 },
  optionTitle: { color: '#526157', fontWeight: '800', fontSize: 12, marginTop: 20, marginBottom: 9 },
  options: { flexDirection: 'row', gap: 8 },
  option: { borderRadius: 12, backgroundColor: '#EEF1E8', paddingVertical: 9, paddingHorizontal: 13 },
  optionActive: { backgroundColor: '#315F43' },
  optionDisabled: { opacity: 0.55 },
  optionText: { color: '#667067', fontSize: 12, fontWeight: '700' },
  optionTextActive: { color: '#FFFFFF' },
  footnote: { color: '#879087', fontSize: 11, lineHeight: 16, marginTop: 14 },
  sectionTitle: { color: '#26382C', fontSize: 19, fontWeight: '800', marginTop: 24, marginBottom: 12 },
  stateText: { color: '#68736C', textAlign: 'center', marginTop: 20 },
  empty: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 22 },
  emptyTitle: { color: '#20382A', fontSize: 16, fontWeight: '800' },
  emptyBody: { color: '#68736C', marginTop: 5 },
  itemCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 10 },
});
