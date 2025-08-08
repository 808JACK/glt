// API Configuration (via Gateway)
export const API_BASE_URL = import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8086';

// Local Storage Keys
export const STORAGE_KEYS = {
  USER: 'codecollab_user',
  ACCESS_TOKEN: 'codecollab_access_token',
  REFRESH_TOKEN: 'codecollab_refresh_token',
} as const;

// Application Configuration
export const APP_CONFIG = {
  NAME: import.meta.env.VITE_APP_NAME || 'CodeCollab',
  VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
} as const;

// Validation Rules (matching backend)
export const VALIDATION_RULES = {
  USERNAME_MIN_LENGTH: 6,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_REGEX: /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=]).*$/,
  OTP_LENGTH: 6,
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    SIGNUP: '/auth/signup',
    VERIFY_OTP: '/auth/verify-otp',
    LOGIN: '/auth/login',
    REFRESH_TOKEN: '/auth/refreshAccessToken',
  },
  PROFILE: {
    GET: '/auth/profiles',
    UPDATE: '/auth/profiles',
    UPLOAD_AVATAR: '/auth/profiles',
    BATCH: '/auth/profiles/batch',
  },
  PROBLEM: {
    GET: '/problem',
    LIST: '/problem/list',
  },
} as const;

// Problem Service Configuration
export const PROBLEM_SERVICE_URL = import.meta.env.VITE_PROBLEM_SERVICE_URL || 'http://localhost:8082';