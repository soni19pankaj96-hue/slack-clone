import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private publisher: Redis;
  private subscriber: Redis;

  onModuleInit() {
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT, 10) || 6379,
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    };

    this.publisher = new Redis(redisConfig);
    this.subscriber = new Redis(redisConfig);

    // Handle connection errors gracefully
    this.publisher.on('error', (err) => {
      console.warn('Redis publisher connection error:', err.message);
    });

    this.subscriber.on('error', (err) => {
      console.warn('Redis subscriber connection error:', err.message);
    });

    // Attempt to connect
    this.publisher.connect().catch(() => {
      console.warn('Redis not available - running without pub/sub. Install Redis for multi-instance support.');
    });

    this.subscriber.connect().catch(() => {
      console.warn('Redis subscriber not connected.');
    });
  }

  onModuleDestroy() {
    this.publisher.disconnect();
    this.subscriber.disconnect();
  }

  getPublisher(): Redis {
    return this.publisher;
  }

  getSubscriber(): Redis {
    return this.subscriber;
  }

  async publish(channel: string, message: string) {
    try {
      if (this.publisher.status === 'ready') {
        return this.publisher.publish(channel, message);
      }
    } catch (error) {
      console.warn('Redis publish failed:', error.message);
    }
    return 0;
  }

  async subscribe(channel: string, callback: (message: string) => void) {
    await this.subscriber.subscribe(channel);
    this.subscriber.on('message', (ch, message) => {
      if (ch === channel) {
        callback(message);
      }
    });
  }

  async unsubscribe(channel: string) {
    return this.subscriber.unsubscribe(channel);
  }
}
