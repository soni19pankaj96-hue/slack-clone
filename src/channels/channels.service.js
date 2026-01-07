const {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} = require('@nestjs/common');
const { InjectRepository } = require('@nestjs/typeorm');
const { Repository } = require('typeorm');
const { Channel } = require('./entities/channel.entity');
const { WorkspacesService } = require('../workspaces/workspaces.service');

@Injectable()
class ChannelsService {
  constructor(
    @InjectRepository(Channel)
    channelsRepository,
    @Inject(WorkspacesService)
    workspacesService,
  ) {
    this.channelsRepository = channelsRepository;
    this.workspacesService = workspacesService;
  }

  async create(createChannelDto, userId) {
    // Verify user has access to workspace
    await this.workspacesService.findOne(
      createChannelDto.workspaceId,
      userId,
    );

    const channel = this.channelsRepository.create({
      ...createChannelDto,
    });
    return this.channelsRepository.save(channel);
  }

  async findAll(workspaceId, userId) {
    // Verify user has access to workspace
    await this.workspacesService.findOne(workspaceId, userId);

    return this.channelsRepository.find({
      where: { workspaceId },
      relations: ['members'],
    });
  }

  async findOne(id, userId) {
    const channel = await this.channelsRepository.findOne({
      where: { id },
      relations: ['members', 'workspace'],
    });

    if (!channel) {
      throw new NotFoundException('Channel not found');
    }

    // Verify user has access to workspace
    await this.workspacesService.findOne(channel.workspaceId, userId);

    return channel;
  }

  async addMember(channelId, userId, memberId) {
    const channel = await this.findOne(channelId, userId);
    // Verify user is workspace member
    // Implementation would add member to channel
    return channel;
  }
}

module.exports = { ChannelsService };
