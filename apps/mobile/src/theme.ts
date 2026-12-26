// La Posta Boutique — screenshot-led brand tokens.
// The customer-facing catalog follows the supplied iPhone reference:
// warm white ground, pale blush cards, hot-pink brand actions, muted gray
// copy, a gold staging strip, and turquoise placeholder accents.
// Never invent prices/photos/policies: these tokens are presentation only.
import { StyleSheet } from 'react-native';

export const colors = {
  hotPink: '#e91e63',
  hotPinkDark: '#c2185b',
  hot: '#f21a63',
  heroRose: '#c2185b',
  heroCopy: '#4e4449',
  heroSoft: '#7f737a',
  heroGlass: '#fff0f4',
  blush: '#fff0f4',
  background: '#fffafd',
  ink: '#201b1e',
  inkSoft: '#7f737a',
  muted: '#8c8087',
  teal: '#0b7c6e',
  tealDark: '#095c51',
  tealBright: '#16b8ad',
  white: '#ffffff',
  card: '#ffffff',
  border: '#f1cbd7',
  danger: '#c63a4c',
  success: '#0b7c6e',
  warning: '#9a7900',
  staging: '#9a7900',
  chipBg: '#fff0f4',
  overlay: 'rgba(32,27,30,0.45)',
  dark: '#fffafd',
  darkPanel: '#fff0f4',
  darkCard: '#ffffff',
  greyText: '#8c8087',
  pinkSoft: '#d9477e',
  placeholderTeal: '#16b8ad',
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

// The supplied reference uses a clean sans-serif wordmark. Keep a separate
// script alias for legacy staff/product surfaces without forcing a script logo.
export const fonts = {
  script: 'System',
  body: 'System',
  bodyBold: 'System',
} as const;

export const type = {
  wordmark: {
    fontFamily: fonts.body,
    fontSize: 44,
    fontWeight: '400' as const,
    color: colors.hotPinkDark,
    letterSpacing: -1,
  },
  sectionScript: {
    fontFamily: fonts.script,
    fontSize: 40,
    lineHeight: 46,
    color: colors.hotPinkDark,
  },
  h1: { fontSize: 26, fontWeight: '700' as const, color: colors.ink },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.ink },
  h3: { fontSize: 17, fontWeight: '700' as const, color: colors.ink },
  body: { fontSize: 16, color: colors.ink },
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
    backgroundColor: colors.background,
    borderRadius: 0,
    padding: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.md,
    shadowColor: colors.hotPinkDark,
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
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
    backgroundColor: colors.white,
    borderRadius: radius.button,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 2,
    borderColor: colors.hotPinkDark,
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
    backgroundColor: colors.darkCard,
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
    color: colors.greyText,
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
