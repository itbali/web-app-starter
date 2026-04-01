import { Injectable } from '@nestjs/common';
import { ThrottlerStorage } from '@nestjs/throttler';
import { CacheService } from '../../modules/cache/cache.service';

interface ThrottlerStorageRecord {
  totalHits: number;
  timeToExpire: number;
  isBlocked: boolean;
  timeToBlockExpire: number;
}

/**
 * Redis-backed storage adapter for @nestjs/throttler.
 * Enables distributed rate limiting across multiple API instances.
 */
@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  constructor(private readonly cacheService: CacheService) {}

  async increment(
    key: string,
    ttl: number,
    _limit: number,
    _blockDuration: number,
    _throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const client = this.cacheService.getClient();
    const redisKey = `throttle:${key}`;

    const totalHits = await client.incr(redisKey);

    if (totalHits === 1) {
      await client.expire(redisKey, Math.ceil(ttl / 1000));
    }

    const currentTtl = await client.ttl(redisKey);

    return {
      totalHits,
      timeToExpire: currentTtl * 1000,
      isBlocked: false,
      timeToBlockExpire: 0,
    };
  }
}
