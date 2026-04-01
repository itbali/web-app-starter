import { Injectable, OnModuleDestroy, Logger } from '@nestjs/common';
import { PostHog } from 'posthog-node';
import { getEnv } from '../../config/env.config';

@Injectable()
export class AnalyticsService implements OnModuleDestroy {
  private readonly logger = new Logger(AnalyticsService.name);
  private client: PostHog | null = null;

  constructor() {
    const env = getEnv();
    if (env.POSTHOG_API_KEY) {
      this.client = new PostHog(env.POSTHOG_API_KEY, {
        host: env.POSTHOG_HOST,
        flushAt: 20,
        flushInterval: 10000,
      });
    } else {
      this.logger.warn('POSTHOG_API_KEY not set — analytics disabled');
    }
  }

  async onModuleDestroy() {
    await this.client?.shutdown();
  }

  capture(distinctId: string, event: string, properties?: Record<string, unknown>) {
    if (!this.client) {
      this.logger.debug(`[Analytics] ${event} for ${distinctId}`);
      return;
    }

    this.client.capture({
      distinctId,
      event,
      properties,
    });
  }

  identify(distinctId: string, properties: Record<string, unknown>) {
    if (!this.client) return;

    this.client.identify({
      distinctId,
      properties,
    });
  }

  groupIdentify(groupType: string, groupKey: string, properties: Record<string, unknown>) {
    if (!this.client) return;

    this.client.groupIdentify({
      groupType,
      groupKey,
      properties,
    });
  }
}
