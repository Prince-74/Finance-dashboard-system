import dotenv from 'dotenv';

dotenv.config();

function buildMongoUri() {
  const rawUri = process.env.MONGODB_URI;

  if (!rawUri) {
    return 'mongodb://127.0.0.1:27017/finance_dashboard';
  }

  if (!rawUri.includes('<db_password>')) {
    return rawUri;
  }

  const password = process.env.MONGODB_PASSWORD;

  if (!password) {
    throw new Error(
      'MONGODB_URI contains <db_password>. Set MONGODB_PASSWORD in .env or replace <db_password> directly in MONGODB_URI.'
    );
  }

  return rawUri.replace('<db_password>', encodeURIComponent(password));
}

const required = ['MONGODB_URI', 'JWT_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    console.warn(`Warning: ${key} is not set. Using defaults may be unsafe for production.`);
  }
}

const defaultCors =
  process.env.NODE_ENV === 'production' ? false : ['http://localhost:5173', 'http://127.0.0.1:5173'];

export const env = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: buildMongoUri(),
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : defaultCors,
};
