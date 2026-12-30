// La Posta Boutique — screenshot-led brand tokens.
// The customer-facing catalog follows the supplied iPhone reference:
// warm white ground, pale blush cards, hot-pink brand actions, muted gray
// copy, a gold staging strip, and turquoise placeholder accents.
// Never invent prices/photos/policies: these tokens are presentation only.
import { StyleSheet } from 'react-native';

export const colors = {
  hotPink: '#e91e63',
  hotPinkDark: '#c2185b',
  hot: '#ff2e7e',
  heroRose: '#c2185b',
  heroCopy: '#4c444a',
  heroSoft: '#4c444a',
  heroGlass: '#fdeef2',
  blushDeep: '#fbdce5',
  tealSoft: '#e3f6f2',
  blush: '#fdeef2',
  background: '#fffcfd',
  ink: '#141114',
  inkSoft: '#4c444a',
  muted: '#4c444a',
  teal: '#0b7c6e',
  tealDark: '#095c51',
  tealBright: '#43e0cb',
  white: '#ffffff',
  card: '#ffffff',
  border: '#f0ccd6',
  danger: '#c63a4c',
  success: '#0b7c6e',
  warning: '#9a7900',
  staging: '#9a7900',
  chipBg: '#fdeef2',
  overlay: 'rgba(32,27,30,0.45)',
  dark: '#fffcfd',
  darkPanel: '#fdeef2',
  darkCard: '#ffffff',
  greyText: '#4c444a',
  pinkSoft: '#d9477e',
  placeholderTeal: '#43e0cb',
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

export const fonts = {
  wordmark: 'PinyonScript',
  script: 'GreatVibes',
  display: 'Anton',
  body: 'Archivo',
  bodyBold: 'ArchivoBold',
} as const;

export const type = {
  wordmark: {
    fontFamily: fonts.wordmark,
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
  h1: { fontFamily: fonts.display, fontSize: 26, color: colors.ink },
  h2: { fontFamily: fonts.display, fontSize: 20, color: colors.ink },
  h3: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 16, color: colors.ink },
  bodySoft: { fontFamily: fonts.body, fontSize: 16, color: colors.greyText },
  small: { fontFamily: fonts.body, fontSize: 14, color: colors.greyText },
  caption: { fontFamily: fonts.body, fontSize: 13, color: colors.greyText },
  price: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.hotPinkDark },
  priceMissing: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.hotPink },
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
    fontFamily: fonts.bodyBold,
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
    fontFamily: fonts.bodyBold,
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
    fontFamily: fonts.bodyBold,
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
    fontFamily: fonts.bodyBold,
    color: colors.hotPinkDark,
  },
  pillTextActive: {
    color: colors.white,
  },
  badgeLow: {
    color: colors.hotPinkDark,
    fontSize: 13,
    fontFamily: fonts.bodyBold,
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
    fontFamily: fonts.bodyBold,
    color: colors.muted,
    marginTop: 2,
  },
  tabLabelActive: {
    color: colors.hotPinkDark,
  },
});
