import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Channel } from './entities/channel.entity';
import { CreateChannelDto } from './dto/create-channel.dto';
import { WorkspacesService } from '../workspaces/workspaces.service';

@Injectable()
export class ChannelsService {
  constructor(
    @InjectRepository(Channel)
    private channelsRepository: Repository<Channel>,
    private workspacesService: WorkspacesService,
  ) {}

  async create(createChannelDto: CreateChannelDto, userId: string) {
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

  async findAll(workspaceId: string, userId: string) {
    // Verify user has access to workspace
    await this.workspacesService.findOne(workspaceId, userId);

    return this.channelsRepository.find({
      where: { workspaceId },
      relations: ['members'],
    });
  }

  async findOne(id: string, userId: string) {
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

  async addMember(channelId: string, userId: string, memberId: string) {
    const channel = await this.findOne(channelId, userId);
    // Verify user is workspace member
    // Implementation would add member to channel
    return channel;
  }
}
