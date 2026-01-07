const { Injectable, OnModuleInit, OnModuleDestroy } = require('@nestjs/common');
const Redis = require('ioredis');

@Injectable()
class RedisService {
  constructor() {
    this.publisher = null;
    this.subscriber = null;
  }

  onModuleInit() {
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT, 10) || 6379,
      retryStrategy: (times) => {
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
    if (this.publisher) {
      this.publisher.disconnect();
    }
    if (this.subscriber) {
      this.subscriber.disconnect();
    }
  }

  getPublisher() {
    return this.publisher;
  }

  getSubscriber() {
    return this.subscriber;
  }

  async publish(channel, message) {
    try {
      if (this.publisher && this.publisher.status === 'ready') {
        return this.publisher.publish(channel, message);
      }
    } catch (error) {
      console.warn('Redis publish failed:', error.message);
    }
    return 0;
  }

  async subscribe(channel, callback) {
    if (!this.subscriber) return;
    await this.subscriber.subscribe(channel);
    this.subscriber.on('message', (ch, message) => {
      if (ch === channel) {
        callback(message);
      }
    });
  }

  async unsubscribe(channel) {
    if (!this.subscriber) return;
    return this.subscriber.unsubscribe(channel);
  }
}

module.exports = { RedisService };
