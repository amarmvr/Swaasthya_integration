export const Colors = {
  primary: '#2F6EDB',
  primaryLight: '#5A9CFF',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  text: {
    primary: '#1A1A1A',
    secondary: '#64748B',
    tertiary: '#94A3B8',
    inverse: '#FFFFFF',
  },
  zones: {
    red: '#E74C3C',
    redBg: '#FDEDEC',
    yellow: '#F5A623',
    yellowBg: '#FEF5E9',
    green: '#2ECC71',
    greenBg: '#EAFAF1',
  },
  border: '#E2E8F0',
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
};

export const Radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const FontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
};

import { Platform } from 'react-native';

const createShadow = (offsetY: number, opacity: number, radius: number, elevation: number) => {
  if (Platform.OS === 'web') {
    return { boxShadow: `0px ${offsetY}px ${radius}px rgba(0,0,0,${opacity})` } as any;
  }
  return {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: offsetY },
    shadowOpacity: opacity,
    shadowRadius: radius,
    elevation,
  };
};

export const Shadows = {
  sm: createShadow(1, 0.05, 2, 2),
  md: createShadow(4, 0.1, 6, 4),
  lg: createShadow(10, 0.1, 15, 10),
};

export type ZoneType = 'red' | 'yellow' | 'green';

export const getZoneColor = (zone: ZoneType) => Colors.zones[zone];
export const getZoneBgColor = (zone: ZoneType) => Colors.zones[`${zone}Bg` as keyof typeof Colors.zones];
export const getZoneLabel = (zone: ZoneType) => {
  const labels = { red: 'Red Zone — Critical Care', yellow: 'Yellow Zone — Urgent Care', green: 'Green Zone — Stable Care' };
  return labels[zone];
};
export const getZoneShortLabel = (zone: ZoneType) => {
  const labels = { red: 'Critical', yellow: 'Urgent', green: 'Stable' };
  return labels[zone];
};
