import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from './Card';

interface ErrorScreenProps {
  code: string;
  icon: LucideIcon;
  title: ReactNode;
  text: ReactNode;
  action?: ReactNode;
}

export function ErrorScreen({ code, icon: Icon, title, text, action }: ErrorScreenProps) {
  return (
    <Card
      style={{
        padding: '64px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 14,
        flex: 1,
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 150,
          height: 150,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        aria-hidden
      >
        <div
          style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'var(--p50)' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 22,
            borderRadius: '50%',
            border: '2px dashed var(--p)',
            opacity: 0.35,
          }}
        />
        <Icon size={56} strokeWidth={1.8} style={{ position: 'relative', color: 'var(--pt)' }} />
      </div>
      <div
        style={{
          fontSize: 56,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: 'var(--pt)',
          lineHeight: 1,
        }}
      >
        {code}
      </div>
      <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{title}</h1>
      <p style={{ margin: 0, color: 'var(--fg2)', maxWidth: 440, lineHeight: 1.55 }}>{text}</p>
      {action}
    </Card>
  );
}
