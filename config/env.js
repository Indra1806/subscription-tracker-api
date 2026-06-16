import { config } from "dotenv";

config({ path: `.env.${process.env.NODE_ENV || 'development'}.local` });

// Also load the default .env file if it exists, but don't override already loaded variables
config({ path: '.env', override: false });

export const PORT = process.env.PORT || 5500;
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const DATABASE_URI = process.env.MONGO_URI || process.env.DATABASE_URI || 'mongodb://localhost:27017/subs-tracker';
export const SERVER_URL = process.env.SERVER_URL || `http://localhost:${PORT}`;
export const JWT_SECRET = process.env.JWT_SECRET || 'subs-tracker-secret';
export const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '1d';

// Renamed for consistency with README and subscription.controller.js
export const UPSTASH_WORKFLOW_API_KEY = process.env.UPSTASH_WORKFLOW_API_KEY || '';
export const UPSTASH_WORKFLOW_API_URL = process.env.UPSTASH_WORKFLOW_API_URL || 'https://qstash.upstash.io';
export const UPSTASH_CURRENT_SIGNING_KEY = process.env.UPSTASH_CURRENT_SIGNING_KEY || process.env.QSTASH_CURRENT_SIGNING_KEY || '';
export const UPSTASH_NEXT_SIGNING_KEY = process.env.UPSTASH_NEXT_SIGNING_KEY || process.env.QSTASH_NEXT_SIGNING_KEY || '';
export const EMAIL_USER = process.env.EMAIL_USER || ''; // Email address for sending reminders
export const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD || ''; // Password or app-specific password for the email user
