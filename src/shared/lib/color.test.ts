import { contrastRatio, hasEnoughContrast, isHexColor, mix } from './color';

describe('color helpers', () => {
  it('mixes two colours', () => {
    expect(mix('#000000', '#FFFFFF', 0.5)).toBe('#808080');
    expect(mix('#1D4ED8', '#1D4ED8', 0.3)).toBe('#1D4ED8');
  });

  it('computes WCAG contrast', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(hasEnoughContrast('#1D4ED8')).toBe(true);
    expect(hasEnoughContrast('#FACC15')).toBe(false);
  });

  it('validates hex input', () => {
    expect(isHexColor('#fff')).toBe(true);
    expect(isHexColor('#12345G')).toBe(false);
  });
});
