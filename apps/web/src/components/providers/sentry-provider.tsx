'use client';

import { useEffect, type ReactNode } from 'react';

interface SentryProviderProps {
  children: ReactNode;
}

/**
 * Client-side Sentry initialization provider.
 * Sentry is initialized via `sentry.client.config.ts` which is auto-loaded
 * by `@sentry/nextjs`. This provider exists as a hook point for any
 * additional client-side Sentry configuration (e.g. user identification).
 */
export function SentryProvider({ children }: SentryProviderProps) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SENTRY_DSN) {
      console.warn('Sentry DSN is not set — client error tracking is disabled');
    }
  }, []);

  return <>{children}</>;
}
