import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured } from '../../services/supabase';

export default function FoodLayout() {
  const { session, loading } = useAuth();
  if (loading) return null;
  if (isSupabaseConfigured && !session) return <Redirect href="/(auth)/login" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="add" />
      <Stack.Screen name="[id]" />
      <Stack.Screen name="edit/[id]" />
    </Stack>
  );
}
