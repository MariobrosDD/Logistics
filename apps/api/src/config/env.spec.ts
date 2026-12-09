import { validateEnv } from './env';

const base = {
  DATABASE_URL: 'postgresql://localhost/test',
  JWT_SECRET: 'secreto',
};

describe('validateEnv', () => {
  it('requires the mandatory variables', () => {
    expect(() => validateEnv({})).toThrow('DATABASE_URL, JWT_SECRET');
  });

  it('applies default values', () => {
    const env = validateEnv(base);
    expect(env.API_PORT).toBe(3000);
    expect(env.JWT_EXPIRES_IN_SECONDS).toBe(86400);
  });

  it('enables the docs outside production', () => {
    expect(validateEnv(base).API_DOCS).toBe(true);
  });

  it('disables the docs in production', () => {
    expect(validateEnv({ ...base, NODE_ENV: 'production' }).API_DOCS).toBe(
      false,
    );
  });

  it('honors API_DOCS when it is set', () => {
    expect(
      validateEnv({ ...base, NODE_ENV: 'production', API_DOCS: 'true' })
        .API_DOCS,
    ).toBe(true);
    expect(validateEnv({ ...base, API_DOCS: 'false' }).API_DOCS).toBe(false);
  });
});
