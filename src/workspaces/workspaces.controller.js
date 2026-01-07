const {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Inject,
} = require('@nestjs/common');
const {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} = require('@nestjs/swagger');
const { WorkspacesService } = require('./workspaces.service');
const { JwtAuthGuard } = require('../auth/guards/jwt-auth.guard');

@ApiTags('workspaces')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workspaces')
class WorkspacesController {
  constructor(
    @Inject(WorkspacesService)
    workspacesService,
  ) {
    this.workspacesService = workspacesService;
  }

  @Post()
  @ApiOperation({ summary: 'Create a new workspace' })
  @ApiResponse({ status: 201, description: 'Workspace created successfully' })
  async create(@Body() createWorkspaceDto, @Request() req) {
    return this.workspacesService.create(createWorkspaceDto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all workspaces for the current user' })
  @ApiResponse({ status: 200, description: 'List of workspaces' })
  async findAll(@Request() req) {
    return this.workspacesService.findAll(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get workspace by ID' })
  @ApiResponse({ status: 200, description: 'Workspace details' })
  @ApiResponse({ status: 404, description: 'Workspace not found' })
  async findOne(@Param('id') id, @Request() req) {
    return this.workspacesService.findOne(id, req.user.userId);
  }
}

module.exports = { WorkspacesController };
