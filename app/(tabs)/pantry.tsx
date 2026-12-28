import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES } from '../../constants/categories';
import { FoodCard } from '../../components/FoodCard';
import { SetupState } from '../../components/SetupState';
import { useFoods } from '../../hooks/useFoods';
import { isSupabaseConfigured } from '../../services/supabase';
import { usePantryStore } from '../../stores/pantryStore';

export default function PantryScreen() {
  const foodsQuery = useFoods(isSupabaseConfigured);
  const { searchQuery, selectedCategory, sortBy, setSearchQuery, setSelectedCategory, setSortBy } = usePantryStore();

  const foods = useMemo(() => {
    const filtered = (foodsQuery.data ?? []).filter((item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (selectedCategory === 'All' || item.category === selectedCategory),
    );
    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'recent') return b.created_at.localeCompare(a.created_at);
      return a.expiration_date.localeCompare(b.expiration_date);
    });
  }, [foodsQuery.data, searchQuery, selectedCategory, sortBy]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Pantry</Text>
        <Pressable onPress={() => router.push('/food/add')} style={styles.addButton}>
          <Text style={styles.addButtonText}>＋</Text>
        </Pressable>
      </View>
      {!isSupabaseConfigured ? (
        <SetupState />
      ) : (
        <>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search food"
            placeholderTextColor="#929990"
            style={styles.search}
          />
          <FlatList
            horizontal
            data={['All', ...CATEGORIES] as const}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            style={styles.categoryList}
            contentContainerStyle={styles.categoryContent}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => setSelectedCategory(item)}
                style={[styles.categoryChip, selectedCategory === item && styles.categoryChipActive]}
              >
                <Text style={[styles.categoryText, selectedCategory === item && styles.categoryTextActive]}>{item}</Text>
              </Pressable>
            )}
          />
          <View style={styles.sortRow}>
            {(['expiration', 'name', 'recent'] as const).map((value) => (
              <Pressable key={value} onPress={() => setSortBy(value)} style={[styles.sortChip, sortBy === value && styles.sortChipActive]}>
                <Text style={[styles.sortText, sortBy === value && styles.sortTextActive]}>
                  {value === 'expiration' ? 'Expiration' : value === 'name' ? 'Name' : 'Recent'}
                </Text>
              </Pressable>
            ))}
          </View>
          {foodsQuery.isLoading ? (
            <Text style={styles.stateText}>Loading pantry…</Text>
          ) : foodsQuery.isError ? (
            <Text style={styles.stateText}>Could not load pantry items.</Text>
          ) : (
            <FlatList
              data={foods}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.foodList}
              showsVerticalScrollIndicator={false}
              initialNumToRender={8}
              maxToRenderPerBatch={8}
              windowSize={5}
              removeClippedSubviews
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Text style={styles.emptyTitle}>No food found</Text>
                  <Text style={styles.emptyBody}>Try another filter or add a new pantry item.</Text>
                </View>
              }
              renderItem={({ item }) => (
                <FoodCard
                  item={item}
                  onPress={() => router.push({ pathname: '/food/[id]', params: { id: item.id } })}
                />
              )}
              refreshing={foodsQuery.isRefetching}
              onRefresh={() => {
                void foodsQuery.refetch();
              }}
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED', paddingHorizontal: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 14 },
  title: { color: '#20382A', fontSize: 28, fontWeight: '800' },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#315F43', alignItems: 'center', justifyContent: 'center' },
  addButtonText: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  search: { height: 48, backgroundColor: '#FFFFFF', borderRadius: 15, paddingHorizontal: 16, color: '#20382A' },
  categoryList: { maxHeight: 58, marginTop: 10 },
  categoryContent: { gap: 8, alignItems: 'flex-start' },
  categoryChip: { height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', paddingHorizontal: 14, justifyContent: 'center' },
  categoryChipActive: { backgroundColor: '#315F43' },
  categoryText: { color: '#667067', fontSize: 12, fontWeight: '700' },
  categoryTextActive: { color: '#FFFFFF' },
  sortRow: { flexDirection: 'row', gap: 8, marginVertical: 8 },
  sortChip: { borderRadius: 10, backgroundColor: '#ECEFE7', paddingHorizontal: 10, paddingVertical: 7 },
  sortChipActive: { backgroundColor: '#DDEBDD' },
  sortText: { color: '#7A817C', fontSize: 11, fontWeight: '700' },
  sortTextActive: { color: '#315F43' },
  foodList: { paddingBottom: 100 },
  stateText: { textAlign: 'center', color: '#68736C', marginTop: 40 },
  empty: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 22, marginTop: 12 },
  emptyTitle: { color: '#20382A', fontWeight: '800', fontSize: 16 },
  emptyBody: { color: '#68736C', marginTop: 5 },
});
