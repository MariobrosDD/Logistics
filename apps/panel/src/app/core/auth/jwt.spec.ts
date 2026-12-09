import { isTokenExpired, tokenExpiresAt } from './jwt';

const tokenWith = (payload: object): string =>
  ['e30', btoa(JSON.stringify(payload)).replace(/=+$/, ''), 'firma'].join('.');

describe('jwt', () => {
  it('lee la fecha de vencimiento', () => {
    expect(tokenExpiresAt(tokenWith({ exp: 1_000 }))).toBe(1_000_000);
  });

  it('detecta tokens vencidos y vigentes', () => {
    const now = 5_000_000;
    expect(isTokenExpired(tokenWith({ exp: 4_000 }), now)).toBe(true);
    expect(isTokenExpired(tokenWith({ exp: 6_000 }), now)).toBe(false);
  });

  it('considera vencido un token mal formado', () => {
    expect(isTokenExpired('no-es-un-token')).toBe(true);
    expect(isTokenExpired(tokenWith({ sub: 'sin-exp' }))).toBe(true);
  });
});
