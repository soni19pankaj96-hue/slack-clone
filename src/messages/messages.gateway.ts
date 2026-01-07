import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MessagesService } from './messages.service';
import { RedisService } from '../redis/redis.service';
import { ChannelsService } from '../channels/channels.service';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/ws',
})
export class MessagesGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MessagesGateway.name);
  private userChannels = new Map<string, Set<string>>(); // userId -> Set of channelIds

  constructor(
    private messagesService: MessagesService,
    private jwtService: JwtService,
    private redisService: RedisService,
    private channelsService: ChannelsService,
  ) {
    // Subscribe to Redis channels for message distribution
    this.setupRedisSubscriptions();
  }

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.replace('Bearer ', '');
      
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

  async handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      this.logger.log(`Client ${client.id} disconnected: User ${client.userId}`);
      this.userChannels.delete(client.userId);
    }
  }

  @SubscribeMessage('join_channel')
  async handleJoinChannel(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: string },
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
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: string },
  ) {
    if (!client.userId) {
      return;
    }

    client.leave(`channel:${data.channelId}`);
    this.userChannels.get(client.userId)?.delete(data.channelId);
    client.emit('left_channel', { channelId: data.channelId });
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { content: string; channelId: string },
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
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: string },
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
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: string },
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
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { messageId: string },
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

  private async setupRedisSubscriptions() {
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

  private initializeSubscription(subscriber: any) {
    try {
      subscriber.psubscribe('channel:*');
      
      subscriber.on('pmessage', (pattern: string, channel: string, message: string) => {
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
