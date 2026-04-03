import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../src/constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="opd/index" />
        <Stack.Screen name="opd/patients" />
        <Stack.Screen name="opd/patient/[id]" />
        <Stack.Screen name="opd/add-patient" />
        <Stack.Screen name="opd/reports" />
        <Stack.Screen name="opd/resources" />
      </Stack>
    </>
  );
}
