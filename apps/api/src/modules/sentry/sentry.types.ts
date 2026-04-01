import type { SeverityLevel } from '@sentry/node';

export type SentryLevel = SeverityLevel;

export interface SentryBreadcrumb {
  category?: string;
  message?: string;
  level?: SentryLevel;
  data?: Record<string, unknown>;
}

export interface SentryUser {
  id: string;
  email: string;
  name?: string;
}
