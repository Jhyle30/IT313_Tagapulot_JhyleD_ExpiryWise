import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES, UNITS } from '../../constants/categories';
import { useCreateFood } from '../../hooks/useFoods';
import { foodSchema, type FoodFormInput, type FoodFormValues } from '../../schemas/foodSchema';
import { removeFoodImage, uploadFoodImage } from '../../services/imageService';
import type { FoodCategory, FoodUnit } from '../../types/food';
import { localDateOnly, parseLocalDate } from '../../utils/expiration';

export default function AddFoodScreen() {
  const createFood = useCreateFood();
  const cameraRef = useRef<CameraView>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dateField, setDateField] = useState<'purchase_date' | 'expiration_date' | null>(null);
  const defaultExpiration = new Date();
  defaultExpiration.setDate(defaultExpiration.getDate() + 7);
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FoodFormInput, unknown, FoodFormValues>({
    resolver: zodResolver(foodSchema),
    defaultValues: {
      name: '',
      category: 'Fruits',
      quantity: '1',
      unit: 'piece',
      purchase_date: localDateOnly(),
      expiration_date: localDateOnly(defaultExpiration),
      storage_location: 'Pantry',
      notes: '',
    },
  });
  const category = watch('category');
  const unit = watch('unit');

  const takePhoto = async () => {
    if (!cameraPermission?.granted) {
      const permission = await requestCameraPermission();
      if (!permission.granted) {
        Alert.alert(
          'Camera permission needed',
          'Allow camera access in system settings to capture a food photo.',
          [
            { text: 'Not now', style: 'cancel' },
            ...(permission.canAskAgain ? [] : [{ text: 'Open settings', onPress: () => void Linking.openSettings() }]),
          ],
        );
        return;
      }
    }
    setCameraReady(false);
    setCameraOpen(true);
  };

  const pickPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled) setImageUri(result.assets[0]?.uri ?? null);
    } catch (error) {
      Alert.alert('Could not open gallery', error instanceof Error ? error.message : 'Try again.');
    }
  };

  const capturePhoto = async () => {
    if (!cameraRef.current || !cameraReady) return;
    try {
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (picture?.uri) {
        setImageUri(picture.uri);
        setCameraOpen(false);
      }
    } catch (error) {
      Alert.alert('Could not capture photo', error instanceof Error ? error.message : 'Check that your camera is available.');
    }
  };

  const saveFood = async (values: FoodFormValues) => {
    setUploading(true);
    let uploadedImagePath: string | null = null;
    try {
      uploadedImagePath = imageUri ? await uploadFoodImage(imageUri) : null;
      await createFood.mutateAsync({
        ...values,
        notes: values.notes?.trim() || null,
        image_url: uploadedImagePath,
      });
      router.replace('/(tabs)/pantry');
    } catch (error) {
      if (uploadedImagePath) {
        try {
          await removeFoodImage(uploadedImagePath);
        } catch (cleanupError) {
          console.error('Unable to remove the unreferenced food photo.', cleanupError);
        }
      }
      Alert.alert('Could not save food', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const busy = uploading || createFood.isPending;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>← Back</Text></Pressable>
        <Text style={styles.title}>Add food</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Food name</Text>
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value, onBlur } }) => (
            <TextInput value={value} onChangeText={onChange} onBlur={onBlur} style={styles.input} placeholder="e.g. Apples" />
          )}
        />
        {errors.name && <Text style={styles.error}>{errors.name.message}</Text>}

        <Text style={styles.label}>Category</Text>
        <View style={styles.options}>
          {CATEGORIES.map((item) => (
            <Pressable key={item} onPress={() => setValue('category', item as FoodCategory, { shouldValidate: true })} style={[styles.option, category === item && styles.optionActive]}>
              <Text style={[styles.optionText, category === item && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        {errors.category && <Text style={styles.error}>{errors.category.message}</Text>}

        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={styles.label}>Quantity</Text>
            <Controller
              control={control}
              name="quantity"
              render={({ field: { onChange, value, onBlur } }) => (
                <TextInput value={value} onChangeText={onChange} onBlur={onBlur} keyboardType="decimal-pad" style={styles.input} />
              )}
            />
            {errors.quantity && <Text style={styles.error}>{errors.quantity.message}</Text>}
          </View>
          <View style={styles.flex}>
            <Text style={styles.label}>Unit</Text>
            <View style={styles.unitRow}>
              {UNITS.map((item) => (
                <Pressable key={item} onPress={() => setValue('unit', item as FoodUnit)} style={[styles.unit, unit === item && styles.unitActive]}>
                  <Text style={[styles.unitText, unit === item && styles.unitTextActive]}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <Text style={styles.label}>Purchase date</Text>
        <Pressable onPress={() => setDateField('purchase_date')} style={styles.input}>
          <Text style={styles.dateText}>{watch('purchase_date')}</Text>
        </Pressable>
        {errors.purchase_date && <Text style={styles.error}>{errors.purchase_date.message}</Text>}

        <Text style={styles.label}>Expiration date</Text>
        <Pressable onPress={() => setDateField('expiration_date')} style={styles.input}>
          <Text style={styles.dateText}>{watch('expiration_date')}</Text>
        </Pressable>
        {errors.expiration_date && <Text style={styles.error}>{errors.expiration_date.message}</Text>}
        {dateField ? (
          <DateTimePicker
            value={parseLocalDate(watch(dateField))}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event: DateTimePickerEvent, selectedDate?: Date) => {
              if (event.type === 'set' && selectedDate) {
                setValue(dateField, localDateOnly(selectedDate), { shouldValidate: true });
              }
              setDateField(null);
            }}
          />
        ) : null}

        <Text style={styles.label}>Storage location</Text>
        <Controller
          control={control}
          name="storage_location"
          render={({ field: { onChange, value } }) => (
            <TextInput value={value} onChangeText={onChange} style={styles.input} placeholder="Pantry, fridge, freezer…" />
          )}
        />
        {errors.storage_location && <Text style={styles.error}>{errors.storage_location.message}</Text>}

        <Text style={styles.label}>Notes</Text>
        <Controller
          control={control}
          name="notes"
          render={({ field: { onChange, value } }) => (
            <TextInput value={value ?? ''} onChangeText={onChange} multiline style={[styles.input, styles.notes]} />
          )}
        />

        <Text style={styles.label}>Food photo (optional)</Text>
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} contentFit="cover" /> : null}
        <View style={styles.photoActions}>
          <Pressable onPress={() => void takePhoto()} style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>Take photo</Text>
          </Pressable>
          <Pressable onPress={() => void pickPhoto()} style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>Choose from gallery</Text>
          </Pressable>
        </View>
        {imageUri ? (
          <Pressable onPress={() => setImageUri(null)}><Text style={styles.removePhoto}>Remove photo</Text></Pressable>
        ) : null}

        <Pressable disabled={busy} onPress={() => void handleSubmit(saveFood)()} style={[styles.save, busy && styles.disabled]}>
          <Text style={styles.saveText}>{uploading ? 'Uploading photo…' : createFood.isPending ? 'Saving…' : 'Save food'}</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={cameraOpen} animationType="slide" onRequestClose={() => setCameraOpen(false)}>
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing="back"
            onCameraReady={() => setCameraReady(true)}
            onMountError={(event) => {
              setCameraOpen(false);
              Alert.alert('Camera unavailable', event.message);
            }}
          />
          <View style={styles.cameraControls}>
            <Pressable onPress={() => setCameraOpen(false)} style={styles.cameraCancel}>
              <Text style={styles.cameraCancelText}>Cancel</Text>
            </Pressable>
            <Pressable disabled={!cameraReady} onPress={() => void capturePhoto()} style={[styles.capture, !cameraReady && styles.disabled]}>
              <View style={styles.captureInner} />
            </Pressable>
            <View style={styles.cameraSpacer} />
          </View>
        </View>
      </Modal>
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
  dateText: { color: '#20382A', fontSize: 14, paddingTop: 4 },
  error: { color: '#984E4E', fontSize: 12, marginTop: 4 },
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
  photoActions: { flexDirection: 'row', gap: 8 },
  secondaryButton: { flex: 1, minHeight: 46, borderRadius: 14, backgroundColor: '#E7EEE5', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  secondaryText: { color: '#315F43', fontSize: 12, fontWeight: '800', textAlign: 'center' },
  preview: { width: '100%', height: 180, borderRadius: 16, marginBottom: 10 },
  removePhoto: { color: '#984E4E', fontWeight: '700', marginTop: 8 },
  save: { height: 54, borderRadius: 16, backgroundColor: '#315F43', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  disabled: { opacity: 0.65 },
  saveText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  cameraContainer: { flex: 1, backgroundColor: '#111111' },
  cameraControls: { position: 'absolute', left: 0, right: 0, bottom: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  cameraCancel: { minWidth: 80, padding: 14 },
  cameraCancelText: { color: '#FFFFFF', fontWeight: '800' },
  capture: { width: 72, height: 72, borderRadius: 36, borderWidth: 4, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  captureInner: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#FFFFFF' },
  cameraSpacer: { minWidth: 80 },
});
