export const Colors = {
  // Base minimalista (tons neutros)
  background: '#FDFCFB', // off-white quente
  surface: '#FFFFFF',
  surfaceSecondary: '#F7F5F9', // fundo sutil para agrupar seções
  white: '#FFFFFF',
  text: '#18181B',       // quase preto
  textSecondary: '#71717A', // cinza médio
  textMuted: '#A1A1AA',  // cinza suave para rótulos secundários
  border: '#E4E4E7',     // cinza claro
  borderLight: '#F2F2F4', // borda ainda mais suave

  // Destaque único — violeta para diferenciar
  accent: '#7C3AED',
  accentDark: '#6D28D9',
  accentLight: '#FAF5FF',

  // Semânticos
  error: '#E11D48',
  success: '#059669',
  warning: '#D97706',
  shadow: '#000000',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const BorderRadius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const Typography = {
  xs: { fontSize: 12, lineHeight: 16 },
  sm: { fontSize: 14, lineHeight: 20 },
  md: { fontSize: 16, lineHeight: 24 },
  lg: { fontSize: 18, lineHeight: 24 },
  xl: { fontSize: 20, lineHeight: 28 },
  '2xl': { fontSize: 24, lineHeight: 32 },
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
} as const;