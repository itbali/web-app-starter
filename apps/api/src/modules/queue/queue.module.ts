import { Global, Module } from '@nestjs/common';
import { getEnv } from '../../config/env.config';

/**
 * Global queue module providing BullMQ connection configuration.
 * Individual modules create their own queues using the shared Redis connection.
 */

export const QUEUE_CONNECTION = 'QUEUE_CONNECTION';

@Global()
@Module({
  providers: [
    {
      provide: QUEUE_CONNECTION,
      useFactory: () => {
        const env = getEnv();
        // Parse Redis URL into ioredis-compatible connection options
        const url = new URL(env.REDIS_URL);
        return {
          host: url.hostname,
          port: parseInt(url.port || '6379', 10),
          password: url.password || undefined,
          db: url.pathname ? parseInt(url.pathname.slice(1), 10) || 0 : 0,
        };
      },
    },
  ],
  exports: [QUEUE_CONNECTION],
})
export class QueueModule {}
