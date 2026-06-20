import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import type { RedisClientType } from 'redis';

@Injectable()
export class RealtimeService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  private getRedisClient(): RedisClientType | null {
    // With cache-manager-redis-yet, the client is available in the store
    const store = (this.cacheManager as any).store;
    return store?.client || null;
  }

  async trackVisitor(siteId: string, visitorId: string) {
    const client = this.getRedisClient();
    if (!client) return;

    const key = `realtime:${siteId}`;
    const now = Date.now();

    // ZADD: key, score (timestamp), value (visitorId)
    // In redis v4/v5 (NPM package), it's client.zAdd(key, { score: now, value: visitorId })
    try {
      await client.zAdd(key, { score: now, value: visitorId });
      // Set expiration for the key itself to 15 mins (if it's new)
      await client.expire(key, 900);
    } catch (error) {
      console.error('Redis Error (trackVisitor):', error);
    }
  }

  async getActiveCount(siteId: string): Promise<number> {
    const client = this.getRedisClient();
    if (!client) return 0;

    const key = `realtime:${siteId}`;
    const now = Date.now();
    const fifteenMinutesAgo = now - 15 * 60 * 1000;

    try {
      // Clean up old entries first
      await client.zRemRangeByScore(key, 0, fifteenMinutesAgo);
      // Count unique visitors in the window
      return await client.zCount(key, fifteenMinutesAgo, now);
    } catch (error) {
      console.error('Redis Error (getActiveCount):', error);
      return 0;
    }
  }
}
