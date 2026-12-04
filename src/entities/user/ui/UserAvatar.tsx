const PALETTE = [
  ['#DBEAFE', '#1D4ED8'],
  ['#DCFCE7', '#15803D'],
  ['#EDE9FE', '#6D28D9'],
  ['#FEF3C7', '#B45309'],
  ['#FCE7F3', '#BE185D'],
  ['#CFFAFE', '#0E7490'],
  ['#FFEDD5', '#C2410C'],
] as const;

function hash(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

interface UserAvatarProps {
  firstName: string;
  lastName: string;
  size?: number;
}

/** Initials on a colour derived from the name, so the same person always looks the same. */
export function UserAvatar({ firstName, lastName, size = 36 }: UserAvatarProps) {
  const [bg, fg] = PALETTE[hash(firstName + lastName) % PALETTE.length]!;
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: bg,
        color: fg,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: size * 0.36,
        flex: 'none',
      }}
    >
      {initials}
    </span>
  );
}
