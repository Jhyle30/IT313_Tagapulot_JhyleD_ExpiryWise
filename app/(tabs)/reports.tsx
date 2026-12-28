import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES } from '../../constants/categories';
import { useFoods } from '../../hooks/useFoods';
import { isSupabaseConfigured } from '../../services/supabase';
import { getExpirationStatus } from '../../utils/expiration';

function getLastSixMonths() {
  const now = new Date();
  return Array.from({ length: 6 }, (_value, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      label: date.toLocaleDateString(undefined, { month: 'short' }),
    };
  });
}

export default function ReportsScreen() {
  const query = useFoods(isSupabaseConfigured);
  const foods = query.data ?? [];
  const counts = {
    fresh: foods.filter((item) => getExpirationStatus(item.expiration_date) === 'Fresh').length,
    expiring: foods.filter((item) => getExpirationStatus(item.expiration_date) === 'Expiring Soon').length,
    expired: foods.filter((item) => getExpirationStatus(item.expiration_date) === 'Expired').length,
  };
  const months = getLastSixMonths().map((period) => ({
    ...period,
    count: foods.filter((item) => {
      const created = new Date(item.created_at);
      return created.getFullYear() === period.year && created.getMonth() === period.month;
    }).length,
  }));
  const maximumMonthlyCount = Math.max(1, ...months.map((month) => month.count));

  if (query.isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={styles.title}>Reports</Text>
        <Text style={styles.stateText}>Loading inventory statistics…</Text>
      </SafeAreaView>
    );
  }

  if (query.isError) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={styles.title}>Reports</Text>
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Could not load reports</Text>
          <Text style={styles.emptyBody}>Check your connection and try again.</Text>
        </View>
      </SafeAreaView>
    );
  }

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
      <Text style={styles.sectionTitle}>Monthly additions</Text>
      <View style={styles.chart}>
        {months.map((month) => (
          <View key={`${month.year}-${month.month}`} style={styles.monthColumn}>
            <Text style={styles.monthCount}>{month.count}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.bar, { height: `${Math.max(4, (month.count / maximumMonthlyCount) * 100)}%` }]} />
            </View>
            <Text style={styles.monthLabel}>{month.label}</Text>
          </View>
        ))}
      </View>
      <View style={styles.wasteCard}>
        <Text style={styles.wasteCount}>{counts.expired}</Text>
        <View style={styles.wasteCopy}>
          <Text style={styles.category}>Expired items (potential waste)</Text>
          <Text style={styles.monthLabel}>Based on expired pantry records; this is not a disposal log.</Text>
        </View>
      </View>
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
  chart: { flexDirection: 'row', height: 150, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, gap: 8 },
  monthColumn: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  monthCount: { color: '#526157', fontSize: 10, fontWeight: '700', marginBottom: 4 },
  barTrack: { flex: 1, width: '100%', maxWidth: 24, justifyContent: 'flex-end', backgroundColor: '#F0F2EC', borderRadius: 8, overflow: 'hidden' },
  bar: { width: '100%', backgroundColor: '#7FA886', borderRadius: 8 },
  monthLabel: { color: '#879087', fontSize: 10, marginTop: 6 },
  wasteCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#F7E8C6', borderRadius: 16, padding: 16, marginTop: 14 },
  wasteCount: { color: '#8A6516', fontSize: 30, fontWeight: '900' },
  wasteCopy: { flex: 1 },
  stateText: { color: '#68736C', textAlign: 'center', marginTop: 24 },
  empty: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 22 },
  emptyTitle: { color: '#20382A', fontSize: 16, fontWeight: '800' },
  emptyBody: { color: '#68736C', marginTop: 5 },
});
