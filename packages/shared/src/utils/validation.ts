/**
 * Check if a string is a valid email address.
 */
export function isEmail(value: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
}

/**
 * Check if a string is a valid URL.
 */
export function isUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if a string is a valid UUID v4.
 */
export function isUuid(value: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(value);
}

/**
 * Check if a MIME type is a supported image type.
 */
export function isSupportedImageType(mimeType: string): boolean {
  const supported = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
  ];
  return supported.includes(mimeType);
}

/**
 * Check if a MIME type is a supported video type.
 */
export function isSupportedVideoType(mimeType: string): boolean {
  const supported = [
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime',
  ];
  return supported.includes(mimeType);
}

/**
 * Check if a file size is within the allowed limit.
 */
export function isWithinFileSize(sizeInBytes: number, maxSizeInBytes: number): boolean {
  return sizeInBytes > 0 && sizeInBytes <= maxSizeInBytes;
}

/**
 * Check if a string is not empty (after trimming whitespace).
 */
export function isNotEmpty(value: string): boolean {
  return value.trim().length > 0;
}
