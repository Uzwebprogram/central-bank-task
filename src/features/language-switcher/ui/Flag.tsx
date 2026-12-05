import type { Language } from '@/shared/i18n';

/** Square flag artwork (30x30), shown inside a circle. Simplified so it stays crisp at 20px. */
const ART: Record<Language, JSX.Element> = {
  uz: (
    <>
      <rect width="30" height="30" fill="#fff" />
      <rect width="30" height="9.6" fill="#0099B5" />
      <rect y="20.4" width="30" height="9.6" fill="#1EB53A" />
      <rect y="9.6" width="30" height="0.9" fill="#CE1126" />
      <rect y="19.5" width="30" height="0.9" fill="#CE1126" />
      <circle cx="8.4" cy="4.8" r="3" fill="#fff" />
      <circle cx="9.6" cy="4.8" r="2.6" fill="#0099B5" />
      <circle cx="13.2" cy="3.4" r="0.6" fill="#fff" />
      <circle cx="15.2" cy="3.4" r="0.6" fill="#fff" />
      <circle cx="17.2" cy="3.4" r="0.6" fill="#fff" />
      <circle cx="13.2" cy="5.6" r="0.6" fill="#fff" />
      <circle cx="15.2" cy="5.6" r="0.6" fill="#fff" />
      <circle cx="17.2" cy="5.6" r="0.6" fill="#fff" />
    </>
  ),
  ru: (
    <>
      <rect width="30" height="10" fill="#fff" />
      <rect y="10" width="30" height="10" fill="#0039A6" />
      <rect y="20" width="30" height="10" fill="#D52B1E" />
    </>
  ),
  en: (
    <>
      <rect width="30" height="30" fill="#012169" />
      <path d="M0 0L30 30M30 0L0 30" stroke="#fff" strokeWidth="6" />
      <path d="M0 0L30 30M30 0L0 30" stroke="#C8102E" strokeWidth="2" />
      <path d="M15 0V30M0 15H30" stroke="#fff" strokeWidth="9" />
      <path d="M15 0V30M0 15H30" stroke="#C8102E" strokeWidth="5" />
    </>
  ),
};

export function Flag({
  code,
  size = 22,
  className,
}: {
  code: Language;
  size?: number;
  /** AntD menus pass their icon class here */
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 30 30"
      aria-hidden
      className={className}
      style={{ borderRadius: '50%', display: 'block', flex: 'none' }}
    >
      {ART[code]}
    </svg>
  );
}
