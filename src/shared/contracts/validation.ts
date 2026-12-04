export const NAME_MIN = 2;
export const NAME_MAX = 50;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64;

/**
 * Latin or Cyrillic letters. Apostrophes (' ‘ ’ ʻ) and a hyphen are allowed
 * between letters so names like O‘tkir or Abdul-Aziz pass.
 */
export const NAME_REGEX = /^[\p{Script=Latin}\p{Script=Cyrillic}]+(?:['‘’ʻ-][\p{Script=Latin}\p{Script=Cyrillic}]+)*$/u;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9])\S{8,64}$/;

export type PasswordRule = 'length' | 'uppercase' | 'special' | 'noSpaces';

/** Returns the rules a password breaks, in display order. Empty array means valid. */
export function checkPassword(password: string): PasswordRule[] {
  const failed: PasswordRule[] = [];
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) failed.push('length');
  if (!/[A-Z]/.test(password)) failed.push('uppercase');
  if (!/[^A-Za-z0-9\s]/.test(password)) failed.push('special');
  if (/\s/.test(password)) failed.push('noSpaces');
  return failed;
}

export function isValidName(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length >= NAME_MIN && trimmed.length <= NAME_MAX && NAME_REGEX.test(trimmed);
}
