import { ShieldCheck } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './splash.module.css';

const SEEN_KEY = 'urm-splash-seen';
const DURATION_MS = 2900;

// 3 x 3 pieces of the logo; each one flies in from its own side
const PIECES = Array.from({ length: 9 }, (_, i) => {
  const col = i % 3;
  const row = Math.floor(i / 3);
  const dx = col - 1;
  const dy = row - 1;
  const center = dx === 0 && dy === 0;
  return {
    clip: `inset(${row * 33.333}% ${(2 - col) * 33.333}% ${(2 - row) * 33.333}% ${col * 33.333}%)`,
    dx: center ? 0 : dx * 46 + (dy === 0 ? dx * 8 : 0),
    dy: center ? 0 : dy * 42 + (dx === 0 ? dy * 8 : 0),
    rotate: center ? 0 : (dx + dy * 2) * 55 || 120,
    scale: center ? 0.2 : 1.6,
    delay: [0.12, 0, 0.18, 0.06, 0.32, 0.24, 0.2, 0.1, 0.04][i]!,
  };
});

function shouldShow(): boolean {
  if (import.meta.env.MODE === 'test') return false;
  try {
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return false;
  }
}

/** Intro shown once per browser session when the app opens on the login page. */
export function SplashScreen() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(shouldShow);
  const name = t('common.appName');

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // private mode: the intro simply shows again next time
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setVisible(false), reduced ? 900 : DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className={styles.overlay} onClick={() => setVisible(false)} role="presentation">
      <div className={styles.glow} aria-hidden />
      <div className={styles.stage} aria-hidden>
        <span className={styles.ring} />
        <span className={`${styles.ring} ${styles.ringLate}`} />
        {PIECES.map((piece, i) => (
          <span
            key={i}
            className={styles.piece}
            style={
              {
                clipPath: piece.clip,
                '--dx': `${piece.dx}vw`,
                '--dy': `${piece.dy}vh`,
                '--rot': `${piece.rotate}deg`,
                '--scale': piece.scale,
                animationDelay: `${piece.delay}s`,
              } as CSSProperties
            }
          >
            <ShieldCheck size={56} strokeWidth={2.2} />
          </span>
        ))}
        <span className={styles.shine} />
      </div>
      <div className={styles.title}>
        {Array.from(name).map((char, i) => (
          <span key={i} style={{ animationDelay: `${1.15 + i * 0.045}s` }}>
            {char === ' ' ? ' ' : char}
          </span>
        ))}
      </div>
      <div className={styles.tagline}>{t('common.appTagline')}</div>
      <div className={styles.bar} aria-hidden>
        <span />
      </div>
    </div>
  );
}
