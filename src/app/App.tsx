import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { FullPageSpinner } from '@/shared/ui';
import { ErrorBoundary } from './providers/ErrorBoundary';
import { QueryProvider } from './providers/QueryProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { router } from './router/routes';
import './styles/global.css';

export function App() {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <ThemeProvider>
          <Suspense fallback={<FullPageSpinner screen />}>
            <RouterProvider router={router} />
          </Suspense>
        </ThemeProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
