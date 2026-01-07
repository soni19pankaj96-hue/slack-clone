const { Module } = require('@nestjs/common');
const { TypeOrmModule } = require('@nestjs/typeorm');
const { ChannelsService } = require('./channels.service');
const { ChannelsController } = require('./channels.controller');
const { Channel } = require('./entities/channel.entity');
const { WorkspacesModule } = require('../workspaces/workspaces.module');

@Module({
  imports: [TypeOrmModule.forFeature([Channel]), WorkspacesModule],
  controllers: [ChannelsController],
  providers: [ChannelsService],
  exports: [ChannelsService],
})
class ChannelsModule {}
module.exports = { ChannelsModule };
