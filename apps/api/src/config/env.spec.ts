import { validateEnv } from './env';

const base = {
  DATABASE_URL: 'postgresql://localhost/test',
  JWT_SECRET: 'secreto',
};

describe('validateEnv', () => {
  it('exige las variables obligatorias', () => {
    expect(() => validateEnv({})).toThrow('DATABASE_URL, JWT_SECRET');
  });

  it('aplica valores por defecto', () => {
    const env = validateEnv(base);
    expect(env.API_PORT).toBe(3000);
    expect(env.JWT_EXPIRES_IN_SECONDS).toBe(86400);
  });

  it('activa la documentación fuera de producción', () => {
    expect(validateEnv(base).API_DOCS).toBe(true);
  });

  it('desactiva la documentación en producción', () => {
    expect(validateEnv({ ...base, NODE_ENV: 'production' }).API_DOCS).toBe(
      false,
    );
  });

  it('respeta API_DOCS cuando está definida', () => {
    expect(
      validateEnv({ ...base, NODE_ENV: 'production', API_DOCS: 'true' })
        .API_DOCS,
    ).toBe(true);
    expect(validateEnv({ ...base, API_DOCS: 'false' }).API_DOCS).toBe(false);
  });
});
