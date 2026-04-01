import { Throttle } from '@nestjs/throttler';

/**
 * Custom rate limit decorator for per-route overrides.
 * @param limit - Maximum number of requests within the TTL window
 * @param ttl - Time-to-live in milliseconds
 */
export function RateLimit(limit: number, ttl: number) {
  return Throttle({ default: { limit, ttl } });
}
