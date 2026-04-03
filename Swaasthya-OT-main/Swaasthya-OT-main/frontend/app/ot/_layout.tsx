import { Stack } from 'expo-router';

export default function OTLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#F4F7FB' },
        animation: 'slide_from_right',
      }}
    />
  );
}
