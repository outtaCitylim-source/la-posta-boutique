/**
 * Runtime endpoint selection for the staging-native branch.
 *
 * The canonical staging URL is public, not a credential. It is kept as a
 * fixed staging endpoint because the native Gradle embedding path can omit
 * shell environment values even when the CI guard has already verified them.
 * Production never falls through to this staging endpoint.
 */
export const CANONICAL_STAGING_API_BASE_URL =
  'https://la-posta-boutique-staging.vercel.app';

const buildEnvironment =
  process.env.EXPO_PUBLIC_ENVIRONMENT === 'production' ? 'production' : 'staging';

const configuredApiBaseUrl =
  typeof process.env.EXPO_PUBLIC_API_BASE_URL === 'string'
    ? process.env.EXPO_PUBLIC_API_BASE_URL
    : '';

// Local Expo overrides must never redirect staging staff sessions.
export const API_BASE_URL = buildEnvironment === 'staging'
  ? CANONICAL_STAGING_API_BASE_URL
  : configuredApiBaseUrl.replace(/\/$/, '');
