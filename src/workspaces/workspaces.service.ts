import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workspace } from './entities/workspace.entity';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(Workspace)
    private workspacesRepository: Repository<Workspace>,
  ) {}

  async create(createWorkspaceDto: CreateWorkspaceDto, ownerId: string) {
    const workspace = this.workspacesRepository.create({
      ...createWorkspaceDto,
      ownerId,
    });
    return this.workspacesRepository.save(workspace);
  }

  async findAll(userId: string) {
    return this.workspacesRepository
      .createQueryBuilder('workspace')
      .leftJoinAndSelect('workspace.members', 'member')
      .where('member.id = :userId OR workspace.ownerId = :userId', { userId })
      .getMany();
  }

  async findOne(id: string, userId: string) {
    const workspace = await this.workspacesRepository.findOne({
      where: { id },
      relations: ['members', 'channels', 'owner'],
    });

    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    const isMember =
      workspace.ownerId === userId ||
      workspace.members.some((member) => member.id === userId);

    if (!isMember) {
      throw new ForbiddenException('Access denied to workspace');
    }

    return workspace;
  }

  async addMember(workspaceId: string, userId: string, memberId: string) {
    const workspace = await this.findOne(workspaceId, userId);
    // Verify that the requester is the owner or has permission
    if (workspace.ownerId !== userId) {
      throw new ForbiddenException('Only workspace owner can add members');
    }
    // Implementation would add member to workspace
    return workspace;
  }
}
