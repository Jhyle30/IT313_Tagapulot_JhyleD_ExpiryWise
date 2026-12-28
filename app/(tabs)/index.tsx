import { useMemo } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FoodCard } from '../../components/FoodCard';
import { SetupState } from '../../components/SetupState';
import { SummaryCard } from '../../components/SummaryCard';
import { useFoods } from '../../hooks/useFoods';
import { isSupabaseConfigured } from '../../services/supabase';
import { CATEGORIES } from '../../constants/categories';
import { getExpirationStatus } from '../../utils/expiration';
import { usePantryStore } from '../../stores/pantryStore';

export default function DashboardScreen() {
  const configured = isSupabaseConfigured;
  const foodsQuery = useFoods(configured);
  const foods = foodsQuery.data ?? [];
  const setSelectedCategory = usePantryStore((state) => state.setSelectedCategory);

  const statistics = useMemo(() => ({
    total: foods.length,
    expiring: foods.filter((item) => getExpirationStatus(item.expiration_date) === 'Expiring Soon').length,
    expired: foods.filter((item) => getExpirationStatus(item.expiration_date) === 'Expired').length,
    fresh: foods.filter((item) => getExpirationStatus(item.expiration_date) === 'Fresh').length,
  }), [foods]);

  const recentFoods = useMemo(
    () => [...foods].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5),
    [foods],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={foodsQuery.isRefetching}
            onRefresh={() => {
              void foodsQuery.refetch();
            }}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>PANTRY OVERVIEW</Text>
            <Text style={styles.title}>Good morning</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/food/add')}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>＋ Add food</Text>
          </Pressable>
        </View>

        {!configured ? (
          <SetupState />
        ) : foodsQuery.isLoading ? (
          <View style={styles.loadingCard}><Text style={styles.loadingText}>Loading pantry…</Text></View>
        ) : foodsQuery.isError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Could not load your pantry</Text>
            <Text style={styles.errorBody}>Check your connection and try refreshing.</Text>
          </View>
        ) : (
          <>
            <View style={styles.summaryGrid}>
              <SummaryCard label="Total items" value={statistics.total} tone="green" />
              <SummaryCard label="Expiring soon" value={statistics.expiring} tone="amber" />
              <SummaryCard label="Expired" value={statistics.expired} tone="red" />
              <SummaryCard label="Fresh" value={statistics.fresh} tone="sage" />
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <Text style={styles.sectionMeta}>{CATEGORIES.length} available</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
              {CATEGORIES.map((category) => {
                const count = foods.filter((item) => item.category === category).length;
                return (
                  <Pressable
                    key={category}
                    onPress={() => {
                      setSelectedCategory(category);
                      router.push('/(tabs)/pantry');
                    }}
                    style={styles.categoryChip}
                  >
                    <Text style={styles.categoryName}>{category}</Text>
                    <Text style={styles.categoryCount}>{count}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent additions</Text>
              <Pressable onPress={() => router.push('/(tabs)/pantry')}>
                <Text style={styles.viewAll}>View pantry</Text>
              </Pressable>
            </View>

            {recentFoods.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Your pantry is ready</Text>
                <Text style={styles.emptyBody}>Add your first food item to begin tracking expiration dates.</Text>
              </View>
            ) : (
              recentFoods.map((item) => (
                <FoodCard
                  key={item.id}
                  item={item}
                  onPress={() => router.push({ pathname: '/food/[id]', params: { id: item.id } })}
                />
              ))
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED' },
  content: { paddingHorizontal: 18, paddingBottom: 36 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 18 },
  eyebrow: { color: '#7C897F', fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: '#20382A', fontSize: 28, fontWeight: '800', marginTop: 4 },
  addButton: { backgroundColor: '#315F43', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12 },
  addButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  sectionTitle: { color: '#26382C', fontSize: 19, fontWeight: '800' },
  sectionMeta: { color: '#879087', fontSize: 12 },
  categories: { gap: 8, paddingRight: 16 },
  categoryChip: { minWidth: 112, borderRadius: 16, backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 12 },
  categoryName: { color: '#526157', fontSize: 12, fontWeight: '700' },
  categoryCount: { color: '#20382A', fontSize: 20, fontWeight: '800', marginTop: 4 },
  viewAll: { color: '#315F43', fontSize: 13, fontWeight: '800' },
  loadingCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 22, marginTop: 16 },
  loadingText: { color: '#68736C', textAlign: 'center' },
  errorCard: { backgroundColor: '#F5DADA', borderRadius: 20, padding: 18, marginTop: 16 },
  errorTitle: { color: '#984E4E', fontSize: 16, fontWeight: '800' },
  errorBody: { color: '#735D5D', marginTop: 5 },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 20 },
  emptyTitle: { color: '#20382A', fontSize: 16, fontWeight: '800' },
  emptyBody: { color: '#68736C', lineHeight: 20, marginTop: 5 },
});
