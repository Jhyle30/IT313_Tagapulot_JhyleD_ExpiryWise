import { StyleSheet, Text, View } from 'react-native';

export function SetupState() {
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>BACKEND SETUP REQUIRED</Text>
      <Text style={styles.title}>Connect Supabase to load your pantry</Text>
      <Text style={styles.body}>
        Copy `.env.example` to `.env`, then add your project URL and publishable key. Restart Expo after saving.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginTop: 20 },
  eyebrow: { color: '#8A6516', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#20382A', fontSize: 21, fontWeight: '800', marginTop: 8 },
  body: { color: '#68736C', fontSize: 14, lineHeight: 21, marginTop: 8 },
});
