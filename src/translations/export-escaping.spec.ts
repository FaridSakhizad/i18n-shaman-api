import { escapeAndroidString, escapeAppleStrings, toAndroidResourceName } from './export-escaping';

describe('escapeAppleStrings', () => {
  it('escapes quotes, backslashes and control characters', () => {
    expect(escapeAppleStrings('Say "hi"\nC:\\temp\tok\r')).toBe('Say \\"hi\\"\\nC:\\\\temp\\tok\\r');
  });

  it('treats undefined as an empty string', () => {
    expect(escapeAppleStrings(undefined)).toBe('');
  });
});

describe('escapeAndroidString', () => {
  it('escapes apostrophes, quotes, backslashes and newlines', () => {
    expect(escapeAndroidString('It\'s "ok"\\\nnext')).toBe('It\\\'s \\"ok\\"\\\\\\nnext');
  });

  it.each(['@', '?'])('escapes a leading %p', (char) => {
    expect(escapeAndroidString(`${char}value`)).toBe(`\\${char}value`);
  });

  it('keeps @ and ? that are not leading', () => {
    expect(escapeAndroidString('mail@example.com?')).toBe('mail@example.com?');
  });

  it('leaves XML entities to the XML serializer', () => {
    expect(escapeAndroidString('<b> & </b>')).toBe('<b> & </b>');
  });
});

describe('toAndroidResourceName', () => {
  it('keeps valid names unchanged', () => {
    expect(toAndroidResourceName('checkout.pay_now')).toBe('checkout.pay_now');
  });

  it('replaces characters Android does not allow', () => {
    expect(toAndroidResourceName('checkout.pay-now button')).toBe('checkout.pay_now_button');
  });

  it('prefixes names that start with a digit', () => {
    expect(toAndroidResourceName('1st.step')).toBe('_1st.step');
  });
});
