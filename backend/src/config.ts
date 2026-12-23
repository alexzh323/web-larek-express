import dotenv from 'dotenv';

dotenv.config();

export const {
  PORT = 3000,
  DB_ADDRESS = 'mongodb://127.0.0.1:27017/weblarek',
  ORIGIN_ALLOW = 'http://localhost:5173',
  UPLOAD_PATH = 'images',
  UPLOAD_PATH_TEMP = 'temp',
  AUTH_ACCESS_TOKEN_SECRET = 'access-secret-dev',
  AUTH_ACCESS_TOKEN_EXPIRY = '10m',
  AUTH_REFRESH_TOKEN_SECRET = 'refresh-secret-dev',
  AUTH_REFRESH_TOKEN_EXPIRY = '7d',
} = process.env;