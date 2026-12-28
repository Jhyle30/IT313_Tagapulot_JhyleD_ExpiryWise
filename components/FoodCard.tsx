import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useFoodImage } from '../hooks/useFoodImage';
import type { FoodItem } from '../types/food';
import { formatRemainingDays, getExpirationStatus } from '../utils/expiration';

const statusStyles = {
  Fresh: { backgroundColor: '#E5EFE6', color: '#356747' },
  'Expiring Soon': { backgroundColor: '#F8ECCB', color: '#8A6516' },
  Expired: { backgroundColor: '#F3DADA', color: '#984E4E' },
};

interface FoodCardProps {
  item: FoodItem;
  onPress: () => void;
}

export const FoodCard = memo(function FoodCard({ item, onPress }: FoodCardProps) {
  const status = getExpirationStatus(item.expiration_date);
  const palette = statusStyles[status];
  const imageQuery = useFoodImage(item.image_url);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {imageQuery.data ? (
        <Image source={{ uri: imageQuery.data }} style={styles.image} contentFit="cover" />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={styles.placeholderText}>EW</Text>
        </View>
      )}
      <View style={styles.details}>
        <Text numberOfLines={1} style={styles.name}>{item.name}</Text>
        <Text style={styles.quantity}>{item.quantity} {item.unit}</Text>
        <View style={[styles.status, { backgroundColor: palette.backgroundColor }]}>
          <Text style={[styles.statusText, { color: palette.color }]}>
            {formatRemainingDays(item.expiration_date)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    marginBottom: 10,
  },
  pressed: { opacity: 0.82 },
  image: { width: 70, height: 70, borderRadius: 14 },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EDF2E9' },
  placeholderText: { color: '#6D7E70', fontWeight: '800' },
  details: { flex: 1, marginLeft: 12 },
  name: { color: '#23372B', fontSize: 16, fontWeight: '800' },
  quantity: { color: '#7A817C', fontSize: 13, marginTop: 3 },
  status: { alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 5, marginTop: 8 },
  statusText: { fontSize: 11, fontWeight: '700' },
});
