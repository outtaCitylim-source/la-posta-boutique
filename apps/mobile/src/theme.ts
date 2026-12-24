// La Posta Boutique — brand tokens (P0).
// Palette: the agreed Dec 10, 2026 look, ported onto current main —
// black ground, white script, pink/deep/hot, turquoise; blush is for
// accents and product cards only, never the main background.
// Never invent prices/photos/policies: these tokens are presentation only.
import { StyleSheet } from 'react-native';

export const colors = {
  hotPink: '#e91e63',
  hotPinkDark: '#c2185b',
  hot: '#ff2e7e',
  heroRose: '#ffd3e2',
  heroCopy: '#fff3f7',
  heroSoft: '#ffe7ef',
  heroGlass: 'rgba(255,255,255,0.16)',
  blush: '#fdeef2',
  background: '#0a0a0c',
  ink: '#141114',
  inkSoft: '#5c4f56',
  muted: '#b3a1ab',
  teal: '#0b7c6e',
  tealDark: '#095c51',
  tealBright: '#43e0cb',
  white: '#ffffff',
  card: '#1d161d',
  border: '#3a3038',
  danger: '#f28b82',
  success: '#0b7c6e',
  warning: '#e0b34c',
  chipBg: '#fdeef2',
  overlay: 'rgba(20,17,20,0.45)',
  dark: '#0a0a0c',
  darkPanel: '#171217',
  darkCard: '#1d161d',
  greyText: '#b8aeb4',
  pinkSoft: '#ff7eb0',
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
  wordmark: { fontFamily: fonts.script, fontSize: 44, fontStyle: 'italic' as const, fontWeight: '700' as const, color: colors.white },
  sectionScript: { fontFamily: fonts.script, fontSize: 40, lineHeight: 46, color: colors.hot },
  h1: { fontSize: 26, fontWeight: '700' as const, color: colors.white },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.white },
  h3: { fontSize: 17, fontWeight: '700' as const, color: colors.white },
  body: { fontSize: 16, color: colors.white },
  bodySoft: { fontSize: 16, color: colors.greyText },
  small: { fontSize: 14, color: colors.greyText },
  caption: { fontSize: 13, color: colors.greyText },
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
    shadowColor: colors.hotPinkDark,
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  hero: {
    backgroundColor: colors.dark,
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
    backgroundColor: 'transparent',
    borderRadius: radius.button,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 2,
    borderColor: colors.white,
  },
  secondaryButtonText: {
    color: colors.white,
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
    backgroundColor: colors.darkCard,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    fontSize: 17,
    color: colors.white,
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
    color: colors.greyText,
    textAlign: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.dark,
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
    color: colors.pinkSoft,
  },
});
