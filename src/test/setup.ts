import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { i18n } from '@/shared/i18n';
import { resetMockDb } from '@/mocks/handlers';
import { server } from '@/mocks/server';

// jsdom lacks a few browser APIs that antd relies on
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

if (!('ResizeObserver' in window)) {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  (window as unknown as { ResizeObserver: unknown }).ResizeObserver = ResizeObserverStub;
}

window.scrollTo = () => undefined;

beforeAll(async () => {
  await i18n.changeLanguage('uz');
  server.listen({ onUnhandledRequest: 'error' });
});

beforeEach(() => resetMockDb());

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => server.close());
