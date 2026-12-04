export const env = {
  demoMode: import.meta.env.VITE_DEMO_MODE === 'true',
  apiBase: '/api/v1',
} as const;
