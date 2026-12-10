import { isTokenExpired, tokenExpiresAt } from './jwt';

const tokenWith = (payload: object): string =>
  ['e30', btoa(JSON.stringify(payload)).replace(/=+$/, ''), 'firma'].join('.');

describe('jwt', () => {
  it('reads the expiry date', () => {
    expect(tokenExpiresAt(tokenWith({ exp: 1_000 }))).toBe(1_000_000);
  });

  it('detects expired and valid tokens', () => {
    const now = 5_000_000;
    expect(isTokenExpired(tokenWith({ exp: 4_000 }), now)).toBe(true);
    expect(isTokenExpired(tokenWith({ exp: 6_000 }), now)).toBe(false);
  });

  it('treats a malformed token as expired', () => {
    expect(isTokenExpired('no-es-un-token')).toBe(true);
    expect(isTokenExpired(tokenWith({ sub: 'no-exp' }))).toBe(true);
  });
});
