import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDeleteFood, useFood } from '../../hooks/useFoods';
import { useFoodImage } from '../../hooks/useFoodImage';
import { formatRemainingDays, getExpirationStatus } from '../../utils/expiration';

export default function FoodDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useFood(id);
  const removeFood = useDeleteFood();
  const item = query.data;
  const imageQuery = useFoodImage(item?.image_url ?? null);

  const handleDelete = () => {
    Alert.alert('Delete food item?', 'This will remove the item and its reminder.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeFood.mutateAsync(id);
            router.replace('/(tabs)/pantry');
          } catch (error) {
            Alert.alert('Delete failed', error instanceof Error ? error.message : 'Please try again.');
          }
        },
      },
    ]);
  };

  if (query.isLoading) return <SafeAreaView style={styles.safe}><Text style={styles.state}>Loading item…</Text></SafeAreaView>;
  if (query.isError || !item) return <SafeAreaView style={styles.safe}><Text style={styles.state}>Could not load this item.</Text></SafeAreaView>;

  const status = getExpirationStatus(item.expiration_date);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>← Back</Text></Pressable>
        {imageQuery.data ? (
          <Image source={{ uri: imageQuery.data }} style={styles.image} contentFit="cover" />
        ) : (
          <View style={[styles.image, styles.placeholder]}><Text style={styles.placeholderText}>EW</Text></View>
        )}
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.quantity}>{item.quantity} {item.unit}</Text>
          </View>
          <View style={[styles.status, status === 'Expired' ? styles.expired : status === 'Expiring Soon' ? styles.soon : styles.fresh]}>
            <Text style={styles.statusText}>{status}</Text>
          </View>
        </View>
        <View style={styles.card}>
          <Text style={styles.detailLabel}>Expiration</Text>
          <Text style={styles.detailValue}>{formatRemainingDays(item.expiration_date)}</Text>
          <Text style={styles.detailLabel}>Expiration date</Text>
          <Text style={styles.detailValue}>{item.expiration_date}</Text>
          <Text style={styles.detailLabel}>Purchase date</Text>
          <Text style={styles.detailValue}>{item.purchase_date}</Text>
          <Text style={styles.detailLabel}>Storage</Text>
          <Text style={styles.detailValue}>{item.storage_location}</Text>
          {item.notes ? (
            <>
              <Text style={styles.detailLabel}>Notes</Text>
              <Text style={styles.detailValue}>{item.notes}</Text>
            </>
          ) : null}
        </View>
        <Pressable onPress={() => router.push({ pathname: '/food/edit/[id]', params: { id: item.id } })} style={styles.edit}>
          <Text style={styles.editText}>Edit food</Text>
        </Pressable>
        <Pressable onPress={handleDelete} disabled={removeFood.isPending} style={styles.delete}>
          <Text style={styles.deleteText}>{removeFood.isPending ? 'Deleting…' : 'Delete food'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED' },
  content: { paddingHorizontal: 18, paddingBottom: 40 },
  state: { color: '#68736C', textAlign: 'center', marginTop: 40 },
  back: { color: '#315F43', fontWeight: '800', marginTop: 8, marginBottom: 10 },
  image: { width: '100%', height: 220, borderRadius: 22 },
  placeholder: { backgroundColor: '#EDF2E9', alignItems: 'center', justifyContent: 'center' },
  placeholderText: { color: '#6D7E70', fontSize: 28, fontWeight: '900' },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  flex: { flex: 1 },
  title: { color: '#20382A', fontSize: 26, fontWeight: '900' },
  quantity: { color: '#68736C', marginTop: 4 },
  status: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 7 },
  fresh: { backgroundColor: '#DDEBDD' },
  soon: { backgroundColor: '#F7E8C6' },
  expired: { backgroundColor: '#F5DADA' },
  statusText: { color: '#526157', fontSize: 11, fontWeight: '800' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginTop: 16 },
  detailLabel: { color: '#879087', fontSize: 11, fontWeight: '800', marginTop: 10 },
  detailValue: { color: '#20382A', fontSize: 15, fontWeight: '700', marginTop: 3 },
  edit: { height: 52, borderRadius: 16, backgroundColor: '#315F43', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  editText: { color: '#FFFFFF', fontWeight: '800' },
  delete: { height: 52, borderRadius: 16, backgroundColor: '#F3DADA', alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  deleteText: { color: '#984E4E', fontWeight: '800' },
});
