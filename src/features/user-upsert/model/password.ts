import { PASSWORD_MAX, PASSWORD_MIN } from '@/shared/contracts';

export interface PasswordCheck {
  length: boolean;
  uppercase: boolean;
  special: boolean;
  digit: boolean;
}

export function inspectPassword(password: string): { checks: PasswordCheck; score: number } {
  const checks: PasswordCheck = {
    length: password.length >= PASSWORD_MIN && password.length <= PASSWORD_MAX,
    uppercase: /[A-Z]/.test(password),
    special: /[^A-Za-z0-9\s]/.test(password),
    digit: /\d/.test(password),
  };
  if (!password) return { checks, score: 0 };
  const passed = Object.values(checks).filter(Boolean).length;
  return { checks, score: Math.min(5, passed + (password.length >= 12 ? 1 : 0)) };
}

const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const DIGITS = '23456789';
const SPECIAL = '!@#$%^&*-_=+?';

/** Cryptographically random password that always satisfies the policy. */
export function generatePassword(length = 14): string {
  const pick = (set: string) => {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return set[buf[0]! % set.length]!;
  };
  const all = UPPER + LOWER + DIGITS + SPECIAL;
  const chars = [pick(UPPER), pick(LOWER), pick(DIGITS), pick(SPECIAL)];
  while (chars.length < length) chars.push(pick(all));
  // Fisher–Yates shuffle so the guaranteed characters are not always first
  for (let i = chars.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const j = buf[0]! % (i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  return chars.join('');
}
