import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFoods } from '../../hooks/useFoods';
import { isSupabaseConfigured } from '../../services/supabase';
import { getExpirationStatus } from '../../utils/expiration';

export default function NotificationsScreen() {
  const query = useFoods(isSupabaseConfigured);
  const expiring = (query.data ?? []).filter((item) => getExpirationStatus(item.expiration_date) !== 'Fresh');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Reminders</Text>
      {expiring.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Nothing needs attention</Text>
          <Text style={styles.emptyBody}>Expiring and expired items will appear here.</Text>
        </View>
      ) : expiring.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardBody}>Expiration: {item.expiration_date}</Text>
        </View>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED', paddingHorizontal: 18 },
  title: { color: '#20382A', fontSize: 28, fontWeight: '800', marginTop: 8, marginBottom: 16 },
  empty: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 22 },
  emptyTitle: { color: '#20382A', fontSize: 16, fontWeight: '800' },
  emptyBody: { color: '#68736C', marginTop: 5 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 10 },
  cardTitle: { color: '#20382A', fontSize: 16, fontWeight: '800' },
  cardBody: { color: '#68736C', marginTop: 4 },
});
