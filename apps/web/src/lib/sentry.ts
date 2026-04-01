import * as Sentry from '@sentry/nextjs';

/**
 * Capture an error in Sentry with optional context.
 * Safe to call even if Sentry is not initialized — it will be a no-op.
 */
export function captureError(
  error: Error,
  context?: Record<string, unknown>,
): string {
  return Sentry.captureException(error, { extra: context });
}

/**
 * Capture a message in Sentry.
 */
export function captureMessage(
  message: string,
  level?: Sentry.SeverityLevel,
): string {
  return Sentry.captureMessage(message, level);
}

/**
 * Set the current user for Sentry error context.
 */
export function setSentryUser(user: {
  id: string;
  email: string;
  name?: string;
} | null): void {
  if (user) {
    Sentry.setUser({ id: user.id, email: user.email, username: user.name });
  } else {
    Sentry.setUser(null);
  }
}
