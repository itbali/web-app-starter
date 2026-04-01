import { SkipThrottle as NestSkipThrottle } from '@nestjs/throttler';

/**
 * Skip rate limiting for specific routes (e.g., webhooks, auth callbacks).
 */
export function SkipRateLimit() {
  return NestSkipThrottle();
}
