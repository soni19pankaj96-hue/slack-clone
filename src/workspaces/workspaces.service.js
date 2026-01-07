const {
  Injectable,
  NotFoundException,
  ForbiddenException,
} = require('@nestjs/common');
const { InjectRepository } = require('@nestjs/typeorm');
const { Repository } = require('typeorm');
const { Workspace } = require('./entities/workspace.entity');

@Injectable()
class WorkspacesService {
  constructor(
    @InjectRepository(Workspace)
    workspacesRepository,
  ) {
    this.workspacesRepository = workspacesRepository;
  }

  async create(createWorkspaceDto, ownerId) {
    const workspace = this.workspacesRepository.create({
      ...createWorkspaceDto,
      ownerId,
    });
    return this.workspacesRepository.save(workspace);
  }

  async findAll(userId) {
    return this.workspacesRepository
      .createQueryBuilder('workspace')
      .leftJoinAndSelect('workspace.members', 'member')
      .where('member.id = :userId OR workspace.ownerId = :userId', { userId })
      .getMany();
  }

  async findOne(id, userId) {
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

  async addMember(workspaceId, userId, memberId) {
    const workspace = await this.findOne(workspaceId, userId);
    // Verify that the requester is the owner or has permission
    if (workspace.ownerId !== userId) {
      throw new ForbiddenException('Only workspace owner can add members');
    }
    // Implementation would add member to workspace
    return workspace;
  }
}

module.exports = { WorkspacesService };
