import crypto from 'crypto';

const isTest = process.env.NODE_ENV === 'test';

function getRequiredEnv(key: string, fallback: string, altKey?: string): string {
  const value = process.env[key] || (altKey ? process.env[altKey] : undefined);
  if (!value) {
    if (isTest) {
      return fallback;
    }
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config = {
  port: process.env.PORT || 3000,
  passwordPepper: getRequiredEnv('PASSWORD_PEPPER', crypto.randomBytes(32).toString('hex')),
  jwtAccessSecret: getRequiredEnv(
    'JWT_ACCESS_SECRET',
    crypto.randomBytes(64).toString('hex'),
    'JWT_ACCESS_TOKEN_SECRET'
  ),
  jwtRefreshSecret: getRequiredEnv(
    'JWT_REFRESH_SECRET',
    crypto.randomBytes(64).toString('hex'),
    'JWT_REFRESH_TOKEN_SECRET'
  ),
  jwtAccessExpiry: process.env.JWT_ACCESS_EXPIRY || process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiry: process.env.JWT_REFRESH_EXPIRY || process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  ai: {
    provider: process.env.LLM_PROVIDER || 'ollama',
    ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    embedModel: process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text',
    embeddingDimensions: Number(process.env.EMBEDDING_DIMENSIONS || 768),
    timeoutMs: Number(process.env.OLLAMA_TIMEOUT_MS || 30000),
  },
};
