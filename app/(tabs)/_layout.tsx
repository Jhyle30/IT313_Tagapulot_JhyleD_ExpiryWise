import { Redirect, Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured } from '../../services/supabase';

export default function TabsLayout() {
  const { session, loading } = useAuth();
  if (loading) return null;
  if (isSupabaseConfigured && !session) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#315F43',
        tabBarInactiveTintColor: '#8A928C',
        tabBarStyle: { height: 68, paddingTop: 8, paddingBottom: 8 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarIcon: () => <Text>⌂</Text> }} />
      <Tabs.Screen name="pantry" options={{ title: 'Pantry', tabBarIcon: () => <Text>▦</Text> }} />
      <Tabs.Screen name="notifications" options={{ title: 'Reminders', tabBarIcon: () => <Text>◷</Text> }} />
      <Tabs.Screen name="reports" options={{ title: 'Reports', tabBarIcon: () => <Text>◫</Text> }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: () => <Text>⚙</Text> }} />
    </Tabs>
  );
}
