import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/shared/i18n';
import { App } from '@/app/App';
import { env } from '@/shared/config';

async function start() {
  if (env.demoMode) {
    const { startMockApi } = await import('@/mocks/browser');
    await startMockApi();
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
