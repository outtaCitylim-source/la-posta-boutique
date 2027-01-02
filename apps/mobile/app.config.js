module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...(config.extra || {}),
    apiBaseUrl: process.env.EXPO_PUBLIC_ENVIRONMENT === 'production'
      ? (process.env.EXPO_PUBLIC_API_BASE_URL || '').replace(/\/$/, '')
      : 'https://la-posta-boutique-staging.vercel.app',
    environment: process.env.EXPO_PUBLIC_ENVIRONMENT || 'staging',
  },
});
