const { Module } = require('@nestjs/common');
const { TypeOrmModule } = require('@nestjs/typeorm');
const { JwtModule } = require('@nestjs/jwt');
const { MessagesService } = require('./messages.service');
const { MessagesController } = require('./messages.controller');
const { MessagesGateway } = require('./messages.gateway');
const { Message } = require('./entities/message.entity');
const { ReadReceipt } = require('./entities/read-receipt.entity');
const { ChannelsModule } = require('../channels/channels.module');
const { RedisModule } = require('../redis/redis.module');

@Module({
  imports: [
    TypeOrmModule.forFeature([Message, ReadReceipt]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key',
      signOptions: { expiresIn: '7d' },
    }),
    ChannelsModule,
    RedisModule,
  ],
  controllers: [MessagesController],
  providers: [MessagesService, MessagesGateway],
  exports: [MessagesService],
})
class MessagesModule {}
module.exports = { MessagesModule };
