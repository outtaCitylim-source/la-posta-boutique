// La Posta Boutique — brand tokens, matched to Dillon's dark webapp
// screenshot: black ground, white script, pink/deep/hot, turquoise,
// blush cards, radius 18. Presentation only — never invent data.
import { Platform, StyleSheet } from 'react-native';

export const colors = {
  hotPink: '#e91e63',
  hotPinkDark: '#c2185b',
  hot: '#ff2e7e',
  blush: '#fdeef2',
  background: '#fffcfd',
  ink: '#141114',
  inkSoft: '#5c4f56',
  muted: '#8a7a82',
  teal: '#0b7c6e',
  tealDark: '#095c51',
  tealBright: '#43e0cb',
  white: '#ffffff',
  card: '#ffffff',
  border: '#f3d3de',
  danger: '#b3261e',
  success: '#0b7c6e',
  warning: '#8a6d00',
  chipBg: '#fdeef2',
  overlay: 'rgba(20,17,20,0.45)',
  dark: '#0a0a0c',
  darkPanel: '#171217',
  darkCard: '#1d161d',
  greyText: '#b8aeb4',
  pinkSoft: '#ff7eb0',
} as const;

export const radius = {
  card: 18,
  pill: 999,
  button: 14,
} as const;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

// Webapp uses Pinyon Script / Great Vibes / Anton / Archivo. No font files
// are bundled in the mobile app yet, so use each platform's script face
// (Apple-first polish, Android equally usable) and heavy system type for
// the Anton-style display headings. Body is system.
export const fonts = {
  script: Platform.select({ ios: 'Snell Roundhand', android: 'cursive', default: 'Georgia' }) as string,
  body: 'System',
  bodyBold: 'System',
} as const;

export const type = {
  wordmark: { fontFamily: fonts.script, fontSize: 68, lineHeight: 76, color: colors.white, textShadowColor: 'rgba(255,46,126,0.55)', textShadowRadius: 20, textShadowOffset: { width: 0, height: 0 } },
  sectionScript: { fontFamily: fonts.script, fontSize: 40, lineHeight: 46, color: colors.hot, textShadowColor: 'rgba(255,46,126,0.4)', textShadowRadius: 14, textShadowOffset: { width: 0, height: 0 } },
  scriptName: { fontFamily: fonts.script },
  display: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '800' as const,
    letterSpacing: 0.5,
    color: colors.ink,
  },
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
