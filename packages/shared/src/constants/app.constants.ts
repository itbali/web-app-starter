import type { UserRole } from '../types/user';

export const USER_ROLES: Record<Uppercase<UserRole>, UserRole> = {
  USER: 'user',
  ADMIN: 'admin',
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const FILE_LIMITS = {
  MAX_IMAGE_SIZE: 5 * 1024 * 1024,       // 5 MB
  MAX_VIDEO_SIZE: 100 * 1024 * 1024,      // 100 MB
  MAX_DOCUMENT_SIZE: 10 * 1024 * 1024,    // 10 MB
  MAX_AVATAR_SIZE: 2 * 1024 * 1024,       // 2 MB
} as const;

export const SUPPORTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
] as const;

export const SUPPORTED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
] as const;

export const SUPPORTED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/csv',
] as const;

export const PASSWORD = {
  MIN_LENGTH: 8,
  MAX_LENGTH: 128,
} as const;

export const NAME = {
  MIN_LENGTH: 2,
  MAX_LENGTH: 50,
} as const;

export const TOKEN = {
  ACCESS_EXPIRY: '15m',
  REFRESH_EXPIRY: '7d',
  RESET_PASSWORD_EXPIRY: '1h',
  EMAIL_VERIFICATION_EXPIRY: '24h',
} as const;
