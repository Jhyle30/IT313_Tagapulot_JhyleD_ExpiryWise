import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { registerSchema } from '../../schemas/authSchema';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    const result = registerSchema.safeParse({ fullName, email, password });
    if (!result.success) {
      Alert.alert('Check your details', result.error.issues[0]?.message ?? 'Review your registration details.');
      return;
    }
    setSubmitting(true);
    try {
      await signUp(result.data.fullName, result.data.email, result.data.password);
      Alert.alert('Account created', 'Check your email if confirmation is required, then sign in.');
      router.replace('/(auth)/login');
    } catch (error) {
      Alert.alert('Registration failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>← Back</Text></Pressable>
        <View style={styles.form}>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Start your smart pantry journey.</Text>
          <Text style={styles.label}>Full name</Text>
          <TextInput value={fullName} onChangeText={setFullName} style={styles.input} />
          <Text style={styles.label}>Email</Text>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={styles.input} />
          <Text style={styles.label}>Password</Text>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
          <Pressable disabled={submitting} onPress={handleRegister} style={[styles.primary, submitting && styles.disabled]}>
            <Text style={styles.primaryText}>{submitting ? 'Creating…' : 'Create account'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5ED' },
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  back: { color: '#315F43', fontWeight: '800', marginBottom: 12 },
  form: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20 },
  title: { color: '#20382A', fontSize: 28, fontWeight: '900' },
  subtitle: { color: '#68736C', marginTop: 5, marginBottom: 12 },
  label: { color: '#526157', fontSize: 12, fontWeight: '800', marginTop: 10, marginBottom: 7 },
  input: { height: 50, borderRadius: 14, backgroundColor: '#F4F6F1', paddingHorizontal: 14, color: '#20382A' },
  primary: { height: 52, borderRadius: 16, backgroundColor: '#315F43', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  disabled: { opacity: 0.65 },
  primaryText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});
