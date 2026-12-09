export interface Env {
  API_PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN_SECONDS: number;
  API_DOCS: boolean;
}

const required = ['DATABASE_URL', 'JWT_SECRET'] as const;

export const validateEnv = (config: Record<string, unknown>): Env => {
  const missing = required.filter((key) => !config[key]);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  }

  return {
    API_PORT: Number(config.API_PORT ?? 3000),
    DATABASE_URL: String(config.DATABASE_URL),
    JWT_SECRET: String(config.JWT_SECRET),
    JWT_EXPIRES_IN_SECONDS: Number(config.JWT_EXPIRES_IN_SECONDS ?? 86400),
    API_DOCS:
      config.API_DOCS === undefined
        ? config.NODE_ENV !== 'production'
        : String(config.API_DOCS) === 'true',
  };
};
