export type AppEnvironment = 'staging' | 'production';

export const APP_ENVIRONMENT: AppEnvironment =
  process.env.EXPO_PUBLIC_ENVIRONMENT === 'production' ? 'production' : 'staging';

export const APP_ENVIRONMENT_LABEL =
  APP_ENVIRONMENT === 'production' ? 'PRODUCTION' : 'STAGING';
