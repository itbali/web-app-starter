import { Injectable, Logger } from '@nestjs/common';
import * as Sentry from '@sentry/node';
import type { SentryBreadcrumb, SentryLevel, SentryUser } from './sentry.types';
import { getEnv } from '../../config/env.config';

@Injectable()
export class SentryService {
  private readonly logger = new Logger(SentryService.name);
  private initialized = false;

  init(): void {
    const env = getEnv();
    const dsn = env.SENTRY_DSN;

    if (!dsn) {
      this.logger.warn('SENTRY_DSN is not set — Sentry error tracking is disabled');
      return;
    }

    Sentry.init({
      dsn,
      environment: env.SENTRY_ENVIRONMENT,
      tracesSampleRate: env.SENTRY_TRACES_SAMPLE_RATE,
      integrations: [],
    });

    this.initialized = true;
    this.logger.log('Sentry initialized successfully');
  }

  captureException(error: Error, context?: Record<string, unknown>): string {
    if (!this.initialized) {
      this.logger.error(`Uncaptured exception (Sentry disabled): ${error.message}`);
      return '';
    }

    return Sentry.captureException(error, {
      extra: context,
    });
  }

  captureMessage(message: string, level?: SentryLevel): string {
    if (!this.initialized) {
      this.logger.warn(`Uncaptured message (Sentry disabled): ${message}`);
      return '';
    }

    return Sentry.captureMessage(message, level);
  }

  setUser(user: SentryUser): void {
    if (!this.initialized) return;

    Sentry.setUser({
      id: user.id,
      email: user.email,
      username: user.name,
    });
  }

  addBreadcrumb(breadcrumb: SentryBreadcrumb): void {
    if (!this.initialized) return;

    Sentry.addBreadcrumb({
      category: breadcrumb.category,
      message: breadcrumb.message,
      level: breadcrumb.level,
      data: breadcrumb.data,
    });
  }

  startSpan<T>(name: string, op: string, fn: () => T): T {
    if (!this.initialized) {
      return fn();
    }

    return Sentry.startSpan({ name, op }, () => fn());
  }
}
