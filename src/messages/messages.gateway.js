const {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} = require('@nestjs/websockets');
const { Server } = require('socket.io');
const { Logger, Inject } = require('@nestjs/common');
const { JwtService } = require('@nestjs/jwt');
const { MessagesService } = require('./messages.service');
const { RedisService } = require('../redis/redis.service');
const { ChannelsService } = require('../channels/channels.service');

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/ws',
})
class MessagesGateway {
  constructor(
    @Inject(MessagesService)
    messagesService,
    @Inject(JwtService)
    jwtService,
    @Inject(RedisService)
    redisService,
    @Inject(ChannelsService)
    channelsService,
  ) {
    this.messagesService = messagesService;
    this.jwtService = jwtService;
    this.redisService = redisService;
    this.channelsService = channelsService;
    this.logger = new Logger(MessagesGateway.name);
    this.userChannels = new Map(); // userId -> Set of channelIds
    // Subscribe to Redis channels for message distribution
    this.setupRedisSubscriptions();
  }

  async handleConnection(client) {
    try {
      const token = client.handshake.auth.token || (client.handshake.headers.authorization && client.handshake.headers.authorization.replace('Bearer ', ''));
      
      if (!token) {
        this.logger.warn(`Client ${client.id} disconnected: No token`);
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      client.userId = payload.sub;
      
      this.logger.log(`Client ${client.id} connected: User ${client.userId}`);
      
      // Initialize user channels set
      if (!this.userChannels.has(client.userId)) {
        this.userChannels.set(client.userId, new Set());
      }

      client.emit('connected', { userId: client.userId });
    } catch (error) {
      this.logger.error(`Connection error: ${error.message}`);
      client.disconnect();
    }
  }

  async handleDisconnect(client) {
    if (client.userId) {
      this.logger.log(`Client ${client.id} disconnected: User ${client.userId}`);
      this.userChannels.delete(client.userId);
    }
  }

  @SubscribeMessage('join_channel')
  async handleJoinChannel(
    @ConnectedSocket() client,
    @MessageBody() data,
  ) {
    try {
      if (!client.userId) {
        client.emit('error', { message: 'Unauthorized' });
        return;
      }

      // Verify user has access to channel
      await this.channelsService.findOne(data.channelId, client.userId);

      client.join(`channel:${data.channelId}`);
      
      if (!this.userChannels.has(client.userId)) {
        this.userChannels.set(client.userId, new Set());
      }
      this.userChannels.get(client.userId).add(data.channelId);

      client.emit('joined_channel', { channelId: data.channelId });
      this.logger.log(`User ${client.userId} joined channel ${data.channelId}`);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  @SubscribeMessage('leave_channel')
  async handleLeaveChannel(
    @ConnectedSocket() client,
    @MessageBody() data,
  ) {
    if (!client.userId) {
      return;
    }

    client.leave(`channel:${data.channelId}`);
    if (this.userChannels.get(client.userId)) {
      this.userChannels.get(client.userId).delete(data.channelId);
    }
    client.emit('left_channel', { channelId: data.channelId });
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client,
    @MessageBody() data,
  ) {
    try {
      if (!client.userId) {
        client.emit('error', { message: 'Unauthorized' });
        return;
      }

      const message = await this.messagesService.create(
        data.content,
        data.channelId,
        client.userId,
      );

      // Message will be broadcast via Redis subscription
      client.emit('message_sent', { messageId: message.id });
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  @SubscribeMessage('typing_start')
  async handleTypingStart(
    @ConnectedSocket() client,
    @MessageBody() data,
  ) {
    if (!client.userId) {
      return;
    }

    // Broadcast typing indicator to channel members (excluding sender)
    client.to(`channel:${data.channelId}`).emit('user_typing', {
      channelId: data.channelId,
      userId: client.userId,
      isTyping: true,
    });
  }

  @SubscribeMessage('typing_stop')
  async handleTypingStop(
    @ConnectedSocket() client,
    @MessageBody() data,
  ) {
    if (!client.userId) {
      return;
    }

    client.to(`channel:${data.channelId}`).emit('user_typing', {
      channelId: data.channelId,
      userId: client.userId,
      isTyping: false,
    });
  }

  @SubscribeMessage('mark_read')
  async handleMarkRead(
    @ConnectedSocket() client,
    @MessageBody() data,
  ) {
    try {
      if (!client.userId) {
        return;
      }

      await this.messagesService.markAsRead(data.messageId, client.userId);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  async setupRedisSubscriptions() {
    try {
      // Subscribe to Redis message events using pattern subscription
      // This allows receiving messages from any channel channel:*
      const subscriber = this.redisService.getSubscriber();
      
      if (!subscriber) {
        this.logger.warn('Redis subscriber not available - running without pub/sub');
        return;
      }

      // Wait for subscriber to be ready
      if (subscriber.status !== 'ready') {
        subscriber.on('ready', () => {
          this.initializeSubscription(subscriber);
        });
      } else {
        this.initializeSubscription(subscriber);
      }
    } catch (error) {
      this.logger.warn(`Redis subscription setup failed: ${error.message}`);
    }
  }

  initializeSubscription(subscriber) {
    try {
      subscriber.psubscribe('channel:*');
      
      subscriber.on('pmessage', (pattern, channel, message) => {
        try {
          const eventData = JSON.parse(message);
          // Extract channelId from Redis channel name (format: channel:uuid)
          const channelId = channel.replace('channel:', '');
          
          // Broadcast to all clients in the Socket.IO room for this channel
          this.server.to(`channel:${channelId}`).emit(eventData.event, eventData.data);
          
          this.logger.debug(`Broadcasted ${eventData.event} to channel ${channelId}`);
        } catch (error) {
          this.logger.error(`Error handling Redis message: ${error.message}`);
        }
      });
      
      this.logger.log('Redis pub/sub subscriptions initialized');
    } catch (error) {
      this.logger.warn(`Failed to initialize Redis subscription: ${error.message}`);
    }
  }
}

module.exports = { MessagesGateway };
