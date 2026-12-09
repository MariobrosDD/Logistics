import { generateOrderCode, generateTrackingToken } from './order-codes';

describe('order codes', () => {
  it('generates readable codes without ambiguous characters', () => {
    for (let i = 0; i < 200; i++) {
      expect(generateOrderCode()).toMatch(/^ORD-[A-HJ-NP-Z2-9]{8}$/);
    }
  });

  it('generates long, unique tracking tokens', () => {
    const tokens = new Set(Array.from({ length: 500 }, generateTrackingToken));
    expect(tokens.size).toBe(500);
    for (const token of tokens) {
      expect(token).toMatch(/^[A-Za-z0-9_-]{32}$/);
    }
  });
});
