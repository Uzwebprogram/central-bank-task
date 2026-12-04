export const env = {
  /** Demo build: the API is served by an in-browser mock (used for the static preview deployment). */
  demoMode: import.meta.env.VITE_DEMO_MODE === 'true',
  apiBase: '/api/v1',
} as const;
