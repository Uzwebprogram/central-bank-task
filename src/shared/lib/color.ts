type Rgb = [number, number, number];

function toRgb(hex: string): Rgb {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

/** Blends `color` towards `target` by `amount` (0..1). */
export function mix(color: string, target: string, amount: number): string {
  const a = toRgb(color);
  const b = toRgb(target);
  return toHex([0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * amount) as Rgb);
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colours. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** White text on this colour must reach 4.5:1 (WCAG AA for normal text). */
export function hasEnoughContrast(background: string): boolean {
  return contrastRatio(background, '#FFFFFF') >= 4.5;
}

export function isHexColor(value: string): boolean {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
}

/**
 * The accent for text and icons on a given surface: the colour itself when it
 * is readable there, otherwise tinted towards white or black until it is.
 */
export function readableAccent(color: string, surface: string, min = 4.5): string {
  const target = luminance(surface) < 0.2 ? '#FFFFFF' : '#000000';
  for (let step = 0; step <= 20; step++) {
    const candidate = mix(color, target, step * 0.05);
    if (contrastRatio(candidate, surface) >= min) return candidate;
  }
  return target;
}
