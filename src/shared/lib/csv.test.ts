import { toCsv } from './csv';

describe('toCsv', () => {
  it('quotes cells and escapes quotes', () => {
    expect(toCsv(['a'], [['say "hi"']])).toBe('"a"\r\n"say ""hi"""');
  });

  it('neutralises formula injection', () => {
    expect(toCsv(['a'], [['=HYPERLINK("x")']])).toBe('"a"\r\n"\'=HYPERLINK(""x"")"');
  });
});
