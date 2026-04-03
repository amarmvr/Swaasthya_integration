import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as ScreenCapture from 'expo-screen-capture';

export default function RootLayout() {
  useEffect(() => {
    // Prevent screenshots and screen recording
    const enableProtection = async () => {
      try {
        if (Platform.OS !== 'web') {
          await ScreenCapture.preventScreenCaptureAsync();
        }
      } catch (e) {
        // Screen capture prevention not available on web
      }
    };
    enableProtection();

    return () => {
      if (Platform.OS !== 'web') {
        ScreenCapture.allowScreenCaptureAsync();
      }
    };
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      />
    </>
  );
}
