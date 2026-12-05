import { Button } from 'antd';
import { AlertTriangle } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { i18n } from '@/shared/i18n';
import { ErrorScreen } from '@/shared/ui';

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error', error, info.componentStack);
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ height: '100%', overflowY: 'auto', padding: 24, display: 'flex' }}>
        <ErrorScreen
          code="500"
          icon={AlertTriangle}
          title={i18n.t('errors.boundaryTitle')}
          text={i18n.t('errors.boundaryText')}
          action={
            <Button type="primary" size="large" onClick={() => window.location.reload()}>
              {i18n.t('errors.reload')}
            </Button>
          }
        />
      </div>
    );
  }
}
