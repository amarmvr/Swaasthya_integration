import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider } from '../src/data/store';

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="emergency/index" />
        <Stack.Screen name="emergency/zone/[zone]" />
        <Stack.Screen name="emergency/patient/[id]" />
      </Stack>
    </StoreProvider>
  );
}
