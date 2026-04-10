/**
 * Application configuration — load env once; never use process.env outside this module.
 */

import dotenv from 'dotenv';

dotenv.config();

interface Config {
  appName: string;
  appVersion: string;
  port: number;
  debug: boolean;
  nodeEnv: string;
  databaseUrl: string;
  secretKey: string;
  algorithm: string;
  accessTokenExpireMinutes: number;
  corsOrigins: string[];
  logLevel: string;
  uploadDir: string;
  uploadPublicPath: string;
  puppeteerExecutablePath: string;
  telegramBotToken: string;
  telegramChatId: string;
  whatsappApiUrl: string;
  whatsappApiToken: string;
}

function validateEnv(): void {
  // In local development, allow sane defaults when `.env` is absent.
  // In production, fail fast for required secrets.
  if (process.env.NODE_ENV !== 'production') {
    return;
  }

  const required = ['DATABASE_URL', 'SECRET_KEY'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

validateEnv();

export const config: Config = {
  appName: process.env.APP_NAME || 'Minetrack API',
  appVersion: process.env.APP_VERSION || '1.0.0',
  port: parseInt(process.env.PORT || '8000', 10),
  debug: process.env.DEBUG === 'true',
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || 'mysql://root:@localhost:3306/minetrack',
  secretKey: process.env.SECRET_KEY || 'minetrack-dev-secret-key',
  algorithm: process.env.ALGORITHM || 'HS256',
  accessTokenExpireMinutes: parseInt(process.env.ACCESS_TOKEN_EXPIRE_MINUTES || '10080', 10),
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:5173'],
  logLevel: process.env.LOG_LEVEL || 'INFO',
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  uploadPublicPath: process.env.UPLOAD_PUBLIC_PATH || '/uploads',
  puppeteerExecutablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '',
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
  telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
  whatsappApiUrl: process.env.WHATSAPP_API_URL || '',
  whatsappApiToken: process.env.WHATSAPP_API_TOKEN || '',
};
