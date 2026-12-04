import { ShieldCheck } from 'lucide-react';

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: '#fff',
        color: 'var(--p)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 'none',
      }}
      aria-hidden
    >
      <ShieldCheck size={size * 0.5} strokeWidth={2.2} />
    </span>
  );
}
