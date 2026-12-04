const demoMode = import.meta.env.VITE_DEMO_MODE === 'true';

export const env = {
  /** Demo build: the API is served by an in-browser mock (used for the static preview deployment). */
  demoMode,
  /** Shows the test accounts on the login page (always on in the demo build). */
  showDemoAccounts: demoMode || import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === 'true',
  apiBase: '/api/v1',
} as const;
