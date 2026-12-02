import { generateId } from './id';

describe('generateId', () => {
  it('returns 32 hex characters', () => {
    expect(generateId()).toMatch(/^[0-9a-f]{32}$/);
  });

  it('does not repeat', () => {
    const ids = new Set(Array.from({ length: 10000 }, generateId));

    expect(ids.size).toBe(10000);
  });
});
