const demoMode = import.meta.env.VITE_DEMO_MODE === 'true';

export const env = {
  demoMode,
  showDemoAccounts: demoMode || import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === 'true',
  apiBase: '/api/v1',
} as const;
