import { escapeRegExp } from './regex';

describe('escapeRegExp', () => {
  it.each([
    ['(', '\\('],
    ['a.b*c?', 'a\\.b\\*c\\?'],
    ['[x]{1}', '\\[x\\]\\{1\\}'],
    ['$^|\\', '\\$\\^\\|\\\\'],
  ])('escapes %p', (input, expected) => {
    expect(escapeRegExp(input)).toBe(expected);
  });

  it('produces a pattern that matches the input literally', () => {
    const input = 'price (USD) $9.99 [beta]';

    expect(new RegExp(`^${escapeRegExp(input)}$`).test(input)).toBe(true);
  });
});
