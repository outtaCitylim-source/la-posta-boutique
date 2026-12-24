// La Posta Boutique — brand tokens (P0).
// Palette: blush pink + hot pink, turquoise/teal accent, near-black ink.
// Never invent prices/photos/policies: these tokens are presentation only.
import { StyleSheet } from 'react-native';

export const colors = {
  hotPink: '#c9185b',
  hotPinkDark: '#8d1042',
  blush: '#fff1f6',
  background: '#fffaf7',
  ink: '#20131a',
  inkSoft: '#715e68',
  muted: '#8c7480',
  teal: '#0c726e',
  tealBright: '#43e0cb',
  white: '#ffffff',
  card: '#ffffff',
  border: '#ead8e0',
  danger: '#a32635',
  success: '#0b7c6e',
  warning: '#bd7c18',
  chipBg: '#fdeef2',
  overlay: 'rgba(32,19,26,0.45)',
} as const;

export const radius = {
  card: 24,
  pill: 999,
  button: 999,
} as const;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

/** Width reserved for the Apple-first iPad business rail. */
export const layout = {
  businessRailWidth: 220,
} as const;

// Script-style wordmark stack: Expo has no bundled script font, so use the
// platform script fallbacks first, then a serif fallback. Body is system.
export const fonts = {
  script: 'Snell Roundhand, Bradley Hand, cursive, Georgia, serif',
  body: 'System',
  bodyBold: 'System',
} as const;

export const type = {
  wordmark: { fontFamily: fonts.script, fontSize: 44, fontStyle: 'italic' as const, fontWeight: '700' as const, color: colors.hotPinkDark },
  h1: { fontSize: 26, fontWeight: '700' as const, color: colors.ink },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.ink },
  h3: { fontSize: 17, fontWeight: '700' as const, color: colors.ink },
  body: { fontSize: 16, color: colors.ink },
  bodySoft: { fontSize: 16, color: colors.inkSoft },
  small: { fontSize: 14, color: colors.inkSoft },
  caption: { fontSize: 13, color: colors.muted },
  price: { fontSize: 17, fontWeight: '700' as const, color: colors.hotPinkDark },
  priceMissing: { fontSize: 15, fontWeight: '700' as const, color: colors.hotPink },
} as const;

/** Money: integer cents in, "$98.90" out. */
export function money(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return '';
  return `$${(cents / 100).toFixed(2)}`;
}

/** Shared layout styles every screen builds on. */
export const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  pad: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
    shadowColor: colors.hotPinkDark,
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  hero: {
    backgroundColor: colors.hotPinkDark,
    borderRadius: 28,
    padding: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.md,
    shadowColor: colors.hotPinkDark,
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  primaryButton: {
    backgroundColor: colors.hotPink,
    borderRadius: radius.button,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: colors.blush,
    borderRadius: radius.button,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    color: colors.hotPinkDark,
    fontSize: 17,
    fontWeight: '700',
  },
  dangerButton: {
    backgroundColor: colors.danger,
    borderRadius: radius.button,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  dangerButtonText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.45,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    backgroundColor: colors.white,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    fontSize: 17,
    color: colors.ink,
  },
  pill: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  pillActive: {
    backgroundColor: colors.hotPink,
    borderColor: colors.hotPink,
  },
  pillText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.hotPinkDark,
  },
  pillTextActive: {
    color: colors.white,
  },
  badgeLow: {
    color: colors.hotPinkDark,
    fontSize: 13,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  emptyText: {
    fontSize: 16,
    color: colors.inkSoft,
    textAlign: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
    paddingBottom: 10,
    paddingTop: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted,
    marginTop: 2,
  },
  tabLabelActive: {
    color: colors.hotPinkDark,
  },
});
