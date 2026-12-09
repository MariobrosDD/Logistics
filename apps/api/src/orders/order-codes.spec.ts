import { generateOrderCode, generateTrackingToken } from './order-codes';

describe('códigos de pedido', () => {
  it('genera códigos legibles sin caracteres ambiguos', () => {
    for (let i = 0; i < 200; i++) {
      expect(generateOrderCode()).toMatch(/^PED-[A-HJ-NP-Z2-9]{8}$/);
    }
  });

  it('genera tokens de seguimiento largos y únicos', () => {
    const tokens = new Set(Array.from({ length: 500 }, generateTrackingToken));
    expect(tokens.size).toBe(500);
    for (const token of tokens) {
      expect(token).toMatch(/^[A-Za-z0-9_-]{32}$/);
    }
  });
});
