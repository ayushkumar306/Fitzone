import dotenv from 'dotenv';

dotenv.config();

const isTestRun =
  process.env.NODE_ENV === 'test' ||
  Boolean(process.env.NODE_TEST_CONTEXT) ||
  process.execArgv.includes('--test') ||
  process.argv.includes('--test');

const env = {
  nodeEnv: isTestRun ? 'test' : process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || (isTestRun ? 'fitzone-test-jwt-secret-key' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  adminSeed: {
    name: process.env.ADMIN_NAME || 'FITZONE Admin',
    email: process.env.ADMIN_EMAIL || 'admin@fitzone.in',
    phone: process.env.ADMIN_PHONE || '+91 98450 00000',
    password: process.env.ADMIN_PASSWORD || '',
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  },
};

export function validateEnv() {
  const missing = [];
  if (!env.mongoUri && env.nodeEnv !== 'test') missing.push('MONGODB_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

export default env;
