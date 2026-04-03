import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { OTProvider } from '../src/context/OTContext';

export default function RootLayout() {
  return (
    <OTProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#F4F7FB' },
          animation: 'slide_from_right',
        }}
      />
    </OTProvider>
  );
}
