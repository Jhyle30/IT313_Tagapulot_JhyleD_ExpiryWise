import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { loginSchema } from '../../schemas/authSchema';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      Alert.alert('Check your details', result.error.issues[0]?.message ?? 'Review your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await signIn(result.data.email, result.data.password);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Login failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.brand}>
          <Text style={styles.brandMark}>EW</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to manage your pantry.</Text>
        </View>
        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={styles.input} placeholder="you@example.com" />
          <Text style={styles.label}>Password</Text>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry style={styles.input} placeholder="Minimum 6 characters" />
          <Pressable disabled={submitting} onPress={handleLogin} style={[styles.primary, submitting && styles.disabled]}>
            <Text style={styles.primaryText}>{submitting ? 'Signing in…' : 'Sign in'}</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/(auth)/register')} style={styles.linkButton}>
            <Text style={styles.linkText}>Create a new account</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED' },
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  brand: { alignItems: 'center', marginBottom: 30 },
  brandMark: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#315F43', color: '#FFFFFF', textAlign: 'center', textAlignVertical: 'center', lineHeight: 64, fontSize: 20, fontWeight: '900', overflow: 'hidden' },
  title: { color: '#20382A', fontSize: 30, fontWeight: '900', marginTop: 14 },
  subtitle: { color: '#68736C', marginTop: 6 },
  form: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20 },
  label: { color: '#526157', fontSize: 12, fontWeight: '800', marginTop: 10, marginBottom: 7 },
  input: { height: 50, borderRadius: 14, backgroundColor: '#F4F6F1', paddingHorizontal: 14, color: '#20382A' },
  primary: { height: 52, borderRadius: 16, backgroundColor: '#315F43', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  disabled: { opacity: 0.65 },
  primaryText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  linkButton: { alignItems: 'center', paddingVertical: 16 },
  linkText: { color: '#315F43', fontWeight: '800' },
});
