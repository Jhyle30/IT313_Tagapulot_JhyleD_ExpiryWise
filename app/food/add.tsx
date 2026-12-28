import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES, UNITS } from '../../constants/categories';
import { useCreateFood } from '../../hooks/useFoods';
import type { FoodCategory, FoodUnit } from '../../types/food';
import { localDateOnly } from '../../utils/expiration';

export default function AddFoodScreen() {
  const createFood = useCreateFood();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Fruits');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState<FoodUnit>('piece');
  const [purchaseDate, setPurchaseDate] = useState(localDateOnly());
  const [expirationDate, setExpirationDate] = useState('');
  const [location, setLocation] = useState('Pantry');
  const [notes, setNotes] = useState('');

  const handleSave = async () => {
    const numericQuantity = Number(quantity);
    if (!name.trim()) return Alert.alert('Food name required', 'Enter a name for this item.');
    if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) return Alert.alert('Invalid quantity', 'Quantity must be greater than zero.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate) || !/^\d{4}-\d{2}-\d{2}$/.test(expirationDate)) {
      return Alert.alert('Invalid date', 'Use YYYY-MM-DD for both dates.');
    }

    try {
      await createFood.mutateAsync({
        name: name.trim(),
        category,
        quantity: numericQuantity,
        unit,
        purchase_date: purchaseDate,
        expiration_date: expirationDate,
        storage_location: location.trim(),
        notes: notes.trim() || null,
        image_url: null,
      });
      router.replace('/(tabs)/pantry');
    } catch (error) {
      Alert.alert('Could not save food', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>← Back</Text></Pressable>
        <Text style={styles.title}>Add food</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Food name</Text>
        <TextInput value={name} onChangeText={setName} style={styles.input} placeholder="e.g. Apples" />
        <Text style={styles.label}>Category</Text>
        <View style={styles.options}>
          {CATEGORIES.map((item) => (
            <Pressable key={item} onPress={() => setCategory(item)} style={[styles.option, category === item && styles.optionActive]}>
              <Text style={[styles.optionText, category === item && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={styles.label}>Quantity</Text>
            <TextInput value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" style={styles.input} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.label}>Unit</Text>
            <View style={styles.unitRow}>
              {UNITS.slice(0, 5).map((item) => (
                <Pressable key={item} onPress={() => setUnit(item)} style={[styles.unit, unit === item && styles.unitActive]}>
                  <Text style={[styles.unitText, unit === item && styles.unitTextActive]}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
        <Text style={styles.label}>Purchase date</Text>
        <TextInput value={purchaseDate} onChangeText={setPurchaseDate} style={styles.input} />
        <Text style={styles.label}>Expiration date</Text>
        <TextInput value={expirationDate} onChangeText={setExpirationDate} style={styles.input} placeholder="YYYY-MM-DD" />
        <Text style={styles.label}>Storage location</Text>
        <TextInput value={location} onChangeText={setLocation} style={styles.input} placeholder="Pantry, fridge, freezer…" />
        <Text style={styles.label}>Notes</Text>
        <TextInput value={notes} onChangeText={setNotes} multiline style={[styles.input, styles.notes]} />
        <Pressable disabled={createFood.isPending} onPress={handleSave} style={[styles.save, createFood.isPending && styles.disabled]}>
          <Text style={styles.saveText}>{createFood.isPending ? 'Saving…' : 'Save food'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED' },
  header: { paddingHorizontal: 18, paddingBottom: 8 },
  back: { color: '#315F43', fontWeight: '800', marginTop: 8 },
  title: { color: '#20382A', fontSize: 28, fontWeight: '800', marginTop: 6 },
  content: { paddingHorizontal: 18, paddingBottom: 40 },
  label: { color: '#526157', fontSize: 12, fontWeight: '800', marginTop: 12, marginBottom: 7 },
  input: { minHeight: 50, borderRadius: 14, backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 12, color: '#20382A' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { borderRadius: 18, backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 9 },
  optionActive: { backgroundColor: '#315F43' },
  optionText: { color: '#667067', fontSize: 12, fontWeight: '700' },
  optionTextActive: { color: '#FFFFFF' },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  unitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  unit: { borderRadius: 10, backgroundColor: '#FFFFFF', paddingHorizontal: 8, paddingVertical: 10 },
  unitActive: { backgroundColor: '#DDEBDD' },
  unitText: { color: '#667067', fontSize: 11 },
  unitTextActive: { color: '#315F43', fontWeight: '800' },
  notes: { height: 90, textAlignVertical: 'top' },
  save: { height: 54, borderRadius: 16, backgroundColor: '#315F43', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  disabled: { opacity: 0.65 },
  saveText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
