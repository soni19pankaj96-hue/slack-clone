import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Message } from './entities/message.entity';
import { ReadReceipt } from './entities/read-receipt.entity';
import { ChannelsService } from '../channels/channels.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private messagesRepository: Repository<Message>,
    @InjectRepository(ReadReceipt)
    private readReceiptsRepository: Repository<ReadReceipt>,
    private channelsService: ChannelsService,
    private redisService: RedisService,
  ) {}

  async create(content: string, channelId: string, senderId: string) {
    // Verify user has access to channel
    await this.channelsService.findOne(channelId, senderId);

    const message = this.messagesRepository.create({
      content,
      channelId,
      senderId,
    });
    const savedMessage = await this.messagesRepository.save(message);

    // Load sender relation
    const messageWithSender = await this.messagesRepository.findOne({
      where: { id: savedMessage.id },
      relations: ['sender'],
    });

    // Publish to Redis for distribution across instances
    await this.redisService.publish(
      `channel:${channelId}`,
      JSON.stringify({
        event: 'receive_message',
        data: {
          id: messageWithSender.id,
          channelId: messageWithSender.channelId,
          senderId: messageWithSender.senderId,
          content: messageWithSender.content,
          createdAt: messageWithSender.createdAt,
          sender: {
            id: messageWithSender.sender.id,
            name: messageWithSender.sender.name,
            email: messageWithSender.sender.email,
          },
        },
      }),
    );

    return messageWithSender;
  }

  async findAll(channelId: string, userId: string, cursor?: string, limit = 50) {
    // Verify user has access to channel
    await this.channelsService.findOne(channelId, userId);

    const queryBuilder = this.messagesRepository
      .createQueryBuilder('message')
      .leftJoinAndSelect('message.sender', 'sender')
      .where('message.channelId = :channelId', { channelId })
      .orderBy('message.createdAt', 'DESC')
      .limit(limit);

    if (cursor) {
      queryBuilder.andWhere('message.createdAt < :cursor', {
        cursor: new Date(cursor),
      });
    }

    const messages = await queryBuilder.getMany();
    return messages.reverse(); // Return in chronological order
  }

  async markAsRead(messageId: string, userId: string) {
    const message = await this.messagesRepository.findOne({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    // Verify user has access to channel
    await this.channelsService.findOne(message.channelId, userId);

    let receipt = await this.readReceiptsRepository.findOne({
      where: { messageId, userId },
    });

    if (!receipt) {
      receipt = this.readReceiptsRepository.create({
        messageId,
        userId,
        channelId: message.channelId,
      });
      await this.readReceiptsRepository.save(receipt);
    }

    // Publish read receipt event
    await this.redisService.publish(
      `channel:${message.channelId}`,
      JSON.stringify({
        event: 'read_receipt',
        data: {
          messageId,
          userId,
          channelId: message.channelId,
          readAt: receipt.readAt,
        },
      }),
    );

    return receipt;
  }

  async getReadReceipts(messageId: string, userId: string) {
    const message = await this.messagesRepository.findOne({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    await this.channelsService.findOne(message.channelId, userId);

    return this.readReceiptsRepository.find({
      where: { messageId },
      relations: ['user'],
    });
  }
}
