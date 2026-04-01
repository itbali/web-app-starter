import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { MailModule } from './modules/mail/mail.module';
import { StorageModule } from './modules/storage/storage.module';
import { VideoModule } from './modules/video/video.module';
import { QueueModule } from './modules/queue/queue.module';
import { CacheModule } from './modules/cache/cache.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { AiModule } from './modules/ai/ai.module';
import { HealthModule } from './modules/health/health.module';
import { PaymentModule } from './modules/payment/payment.module';
import { SentryModule } from './modules/sentry';
import { CustomThrottlerGuard } from './common/guards/throttle.guard';
import { RedisThrottlerStorage } from './common/storage/redis-throttler.storage';
import { CacheService } from './modules/cache/cache.service';
import { getEnv } from './config/env.config';

const env = getEnv();

@Module({
  imports: [
    // CacheModule must be imported before ThrottlerModule to provide CacheService
    CacheModule,

    // Rate Limiting with Redis storage
    ThrottlerModule.forRootAsync({
      inject: [CacheService],
      useFactory: (cacheService: CacheService) => ({
        throttlers: [
          {
            ttl: env.RATE_LIMIT_TTL,
            limit: env.RATE_LIMIT_MAX,
          },
        ],
        storage: new RedisThrottlerStorage(cacheService),
      }),
    }),

    // Structured Logging (Pino)
    LoggerModule.forRoot({
      pinoHttp: {
        level: env.LOG_LEVEL,
        transport:
          env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: 'SYS:standard',
                },
              }
            : undefined,
        autoLogging: true,
        serializers: {
          req(req: { id: string; method: string; url: string }) {
            return {
              id: req.id,
              method: req.method,
              url: req.url,
            };
          },
          res(res: { statusCode: number }) {
            return {
              statusCode: res.statusCode,
            };
          },
        },
      },
    }),

    SentryModule,
    PrismaModule,
    QueueModule,
    AuthModule,
    UserModule,
    MailModule,
    StorageModule,
    VideoModule,
    AnalyticsModule,
    AiModule,
    HealthModule,
    PaymentModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard,
    },
  ],
})
export class AppModule {}
