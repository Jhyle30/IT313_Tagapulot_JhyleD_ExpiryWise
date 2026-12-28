import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES, UNITS } from '../../../constants/categories';
import { useFood, useUpdateFood } from '../../../hooks/useFoods';
import type { FoodCategory, FoodUnit } from '../../../types/food';

export default function EditFoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useFood(id);
  const updateFood = useUpdateFood();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Fruits');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState<FoodUnit>('piece');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!query.data) return;
    const item = query.data;
    setName(item.name);
    setCategory(item.category);
    setQuantity(String(item.quantity));
    setUnit(item.unit);
    setPurchaseDate(item.purchase_date);
    setExpirationDate(item.expiration_date);
    setLocation(item.storage_location);
    setNotes(item.notes ?? '');
  }, [query.data]);

  const handleSave = async () => {
    const numericQuantity = Number(quantity);
    if (!name.trim() || !Number.isFinite(numericQuantity) || numericQuantity <= 0) {
      return Alert.alert('Check the form', 'Enter a name and a quantity greater than zero.');
    }
    try {
      await updateFood.mutateAsync({
        id,
        input: {
          name: name.trim(),
          category,
          quantity: numericQuantity,
          unit,
          purchase_date: purchaseDate,
          expiration_date: expirationDate,
          storage_location: location.trim(),
          notes: notes.trim() || null,
        },
      });
      router.replace({ pathname: '/food/[id]', params: { id } });
    } catch (error) {
      Alert.alert('Could not update food', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  if (query.isLoading) return <SafeAreaView style={styles.safe}><Text style={styles.state}>Loading item…</Text></SafeAreaView>;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>← Back</Text></Pressable>
        <Text style={styles.title}>Edit food</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Food name</Text>
        <TextInput value={name} onChangeText={setName} style={styles.input} />
        <Text style={styles.label}>Category</Text>
        <View style={styles.options}>
          {CATEGORIES.map((item) => (
            <Pressable key={item} onPress={() => setCategory(item)} style={[styles.option, category === item && styles.optionActive]}>
              <Text style={[styles.optionText, category === item && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Quantity</Text>
        <TextInput value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" style={styles.input} />
        <Text style={styles.label}>Unit</Text>
        <View style={styles.options}>
          {UNITS.map((item) => (
            <Pressable key={item} onPress={() => setUnit(item)} style={[styles.option, unit === item && styles.optionActive]}>
              <Text style={[styles.optionText, unit === item && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Purchase date</Text>
        <TextInput value={purchaseDate} onChangeText={setPurchaseDate} style={styles.input} />
        <Text style={styles.label}>Expiration date</Text>
        <TextInput value={expirationDate} onChangeText={setExpirationDate} style={styles.input} />
        <Text style={styles.label}>Storage location</Text>
        <TextInput value={location} onChangeText={setLocation} style={styles.input} />
        <Text style={styles.label}>Notes</Text>
        <TextInput value={notes} onChangeText={setNotes} multiline style={[styles.input, styles.notes]} />
        <Pressable disabled={updateFood.isPending} onPress={handleSave} style={[styles.save, updateFood.isPending && styles.disabled]}>
          <Text style={styles.saveText}>{updateFood.isPending ? 'Saving…' : 'Save changes'}</Text>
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
  state: { color: '#68736C', textAlign: 'center', marginTop: 40 },
  label: { color: '#526157', fontSize: 12, fontWeight: '800', marginTop: 12, marginBottom: 7 },
  input: { minHeight: 50, borderRadius: 14, backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 12, color: '#20382A' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { borderRadius: 18, backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 9 },
  optionActive: { backgroundColor: '#315F43' },
  optionText: { color: '#667067', fontSize: 12, fontWeight: '700' },
  optionTextActive: { color: '#FFFFFF' },
  notes: { height: 90, textAlignVertical: 'top' },
  save: { height: 54, borderRadius: 16, backgroundColor: '#315F43', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  disabled: { opacity: 0.65 },
  saveText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
