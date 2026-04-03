export const Colors = {
  primary: '#2F6EDB',
  primaryLight: '#5A9CFF',
  secondary: '#5A9CFF',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  border: '#E0E0E0',
  text: {
    primary: '#1A1A1A',
    secondary: '#757575',
    tertiary: '#A0A0A0',
    inverse: '#FFFFFF',
  },
  status: {
    emergency: '#E74C3C',
    emergencyBg: '#FDECEC',
    success: '#2ECC71',
    successBg: '#EAFAF1',
    warning: '#F5A623',
    warningBg: '#FEF5E5',
    info: '#3498DB',
    infoBg: '#EBF5FB',
    neutral: '#95A5A6',
  },
  modules: {
    opd: '#D6E4F0',
    ipd: '#D5EDDA',
    triage: '#FFF5D6',
    emergency: '#FDDEDE',
    ot: '#E8D5F5',
  },
};

export const Spacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  s: 4,
  m: 8,
  l: 12,
  xl: 16,
  round: 999,
};

export const Typography = {
  h1: { fontSize: 24, fontWeight: '700' as const, lineHeight: 32 },
  h2: { fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 26 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodyBold: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },
  caption: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  small: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  } as any,
  floating: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  } as any,
};
