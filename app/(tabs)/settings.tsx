import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured } from '../../services/supabase';

export default function SettingsScreen() {
  const { signOut, session } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch (error) {
      Alert.alert('Sign out failed', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Account</Text>
        <Text style={styles.value}>{session?.user.email ?? 'Setup mode — not signed in'}</Text>
        <Text style={styles.label}>Backend</Text>
        <Text style={styles.value}>{isSupabaseConfigured ? 'Supabase connected' : 'Supabase configuration needed'}</Text>
      </View>
      {isSupabaseConfigured && (
        <Pressable onPress={handleSignOut} style={styles.signOut}>
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED', paddingHorizontal: 18 },
  title: { color: '#20382A', fontSize: 28, fontWeight: '800', marginTop: 8, marginBottom: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20 },
  label: { color: '#879087', fontSize: 11, fontWeight: '800', marginTop: 10 },
  value: { color: '#20382A', fontSize: 15, fontWeight: '700', marginTop: 4 },
  signOut: { height: 52, borderRadius: 16, backgroundColor: '#F3DADA', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  signOutText: { color: '#984E4E', fontWeight: '800' },
});
