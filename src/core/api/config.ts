export const API_CONFIG = {
  baseURL: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://starthubapi-dev.azurewebsites.net/',
  /** Mock is ON unless explicitly disabled. */
  useMock: process.env.EXPO_PUBLIC_USE_MOCK !== 'false',
  timeoutMs: 15000,
};
