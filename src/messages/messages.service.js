const {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} = require('@nestjs/common');
const { InjectRepository } = require('@nestjs/typeorm');
const { Repository } = require('typeorm');
const { Message } = require('./entities/message.entity');
const { ReadReceipt } = require('./entities/read-receipt.entity');
const { ChannelsService } = require('../channels/channels.service');
const { RedisService } = require('../redis/redis.service');

@Injectable()
class MessagesService {
  constructor(
    @InjectRepository(Message)
    messagesRepository,
    @InjectRepository(ReadReceipt)
    readReceiptsRepository,
    @Inject(ChannelsService)
    channelsService,
    @Inject(RedisService)
    redisService,
  ) {
    this.messagesRepository = messagesRepository;
    this.readReceiptsRepository = readReceiptsRepository;
    this.channelsService = channelsService;
    this.redisService = redisService;
  }

  async create(content, channelId, senderId) {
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

  async findAll(channelId, userId, cursor, limit = 50) {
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

  async markAsRead(messageId, userId) {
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

  async getReadReceipts(messageId, userId) {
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

module.exports = { MessagesService };
