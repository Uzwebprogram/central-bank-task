import { checkPassword } from '@/shared/contracts';
import { generatePassword, inspectPassword } from './password';

describe('inspectPassword', () => {
  it('scores an empty password as zero', () => {
    expect(inspectPassword('').score).toBe(0);
  });

  it('flags each rule', () => {
    const { checks } = inspectPassword('abc');
    expect(checks).toEqual({ length: false, uppercase: false, special: false, digit: false });
  });

  it('gives a long, varied password the top score', () => {
    expect(inspectPassword('Str0ng#Password').score).toBe(5);
  });
});

describe('generatePassword', () => {
  it('always satisfies the shared password policy', () => {
    for (let i = 0; i < 50; i++) {
      expect(checkPassword(generatePassword())).toEqual([]);
    }
  });
});
