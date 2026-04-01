import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { Public } from '../../common/decorators/public.decorator';
import { SkipRateLimit } from '../../common/decorators/skip-throttle.decorator';

interface HealthCheck {
  status: string;
  latency?: number;
  error?: string;
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  @Get()
  @Public()
  @SkipRateLimit()
  @ApiOperation({ summary: 'Health check', description: 'Returns the health status of the API and its dependencies' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  @ApiResponse({ status: 503, description: 'Service is degraded' })
  async check() {
    const checks: Record<string, HealthCheck> = {};

    // Database check
    const dbStart = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = { status: 'ok', latency: Date.now() - dbStart };
    } catch (error) {
      checks.database = {
        status: 'error',
        latency: Date.now() - dbStart,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }

    // Redis check
    const redisStart = Date.now();
    try {
      await this.cache.getClient().ping();
      checks.redis = { status: 'ok', latency: Date.now() - redisStart };
    } catch (error) {
      checks.redis = {
        status: 'error',
        latency: Date.now() - redisStart,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }

    const allHealthy = Object.values(checks).every((c) => c.status === 'ok');

    return {
      status: allHealthy ? 'ok' : 'degraded',
      uptime: process.uptime(),
      checks,
    };
  }
}
