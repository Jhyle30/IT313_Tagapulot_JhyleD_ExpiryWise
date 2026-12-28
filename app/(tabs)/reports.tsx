import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES } from '../../constants/categories';
import { useFoods } from '../../hooks/useFoods';
import { isSupabaseConfigured } from '../../services/supabase';
import { getExpirationStatus } from '../../utils/expiration';

export default function ReportsScreen() {
  const query = useFoods(isSupabaseConfigured);
  const foods = query.data ?? [];
  const counts = {
    fresh: foods.filter((item) => getExpirationStatus(item.expiration_date) === 'Fresh').length,
    expiring: foods.filter((item) => getExpirationStatus(item.expiration_date) === 'Expiring Soon').length,
    expired: foods.filter((item) => getExpirationStatus(item.expiration_date) === 'Expired').length,
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Reports</Text>
      <View style={styles.summary}>
        <View><Text style={styles.value}>{foods.length}</Text><Text style={styles.label}>Registered</Text></View>
        <View><Text style={styles.value}>{counts.fresh}</Text><Text style={styles.label}>Fresh</Text></View>
        <View><Text style={styles.value}>{counts.expiring}</Text><Text style={styles.label}>Expiring</Text></View>
        <View><Text style={styles.value}>{counts.expired}</Text><Text style={styles.label}>Expired</Text></View>
      </View>
      <Text style={styles.sectionTitle}>Inventory by category</Text>
      {CATEGORIES.map((category) => {
        const count = foods.filter((item) => item.category === category).length;
        return (
          <View key={category} style={styles.row}>
            <Text style={styles.category}>{category}</Text>
            <Text style={styles.count}>{count}</Text>
          </View>
        );
      })}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED', paddingHorizontal: 18 },
  title: { color: '#20382A', fontSize: 28, fontWeight: '800', marginTop: 8, marginBottom: 16 },
  summary: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16 },
  value: { color: '#20382A', fontSize: 24, fontWeight: '900', textAlign: 'center', minWidth: 72 },
  label: { color: '#68736C', fontSize: 11, textAlign: 'center', marginTop: 3 },
  sectionTitle: { color: '#26382C', fontSize: 19, fontWeight: '800', marginTop: 24, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 7 },
  category: { color: '#526157', fontWeight: '700' },
  count: { color: '#20382A', fontWeight: '900' },
});
