/**
 * Stillwave design tokens — soft pastel Material-inspired system.
 * Warm porcelain canvas, tonal method palettes, generous radii, airy type.
 */

export const ink = {
  strong: '#37324A',
  base: '#4A4458',
  soft: '#7A7490',
  faint: '#A9A3BC',
  onDark: '#F4F1FA',
  onDarkSoft: 'rgba(244,241,250,0.72)',
} as const;

export const canvas = {
  base: '#F8F5F0',
  raised: '#FFFFFF',
  tint: '#F2EDF6',
  night: '#221F3B',
} as const;

export const radius = {
  sm: 14,
  md: 20,
  lg: 28,
  xl: 36,
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const fonts = {
  display: 'Fraunces_600SemiBold',
  displayLight: 'Fraunces_400Regular',
  body: 'Manrope_500Medium',
  bodyBold: 'Manrope_700Bold',
  bodySemi: 'Manrope_600SemiBold',
} as const;

/** Soft elevated card shadow (subtle, colored ambient). */
export const softShadow = {
  boxShadow: '0 10px 24px rgba(107, 94, 142, 0.16)',
} as const;

export const gentleShadow = {
  boxShadow: '0 4px 14px rgba(107, 94, 142, 0.10)',
} as const;

/** Tonal palette carried by every breathing method. */
export interface MethodPalette {
  /** Card / hero gradient, light → slightly deeper pastel. */
  gradient: [string, string];
  /** Practice screen backdrop gradient (can be deeper / moodier). */
  backdrop: [string, string];
  /** Primary accent — readable on the pastel gradient. */
  accent: string;
  /** Deep tone for headings on the pastel surface. */
  deep: string;
  /** Main animation tint. */
  glow: string;
  /** Secondary animation tint. */
  glowSoft: string;
  /** Text color for content sitting on the practice backdrop. */
  onBackdrop: string;
  onBackdropSoft: string;
  /** True when the practice backdrop is dark (switches chrome to light). */
  darkBackdrop?: boolean;
}
