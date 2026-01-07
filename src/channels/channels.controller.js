const {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  Inject,
} = require('@nestjs/common');
const {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} = require('@nestjs/swagger');
const { ChannelsService } = require('./channels.service');
const { JwtAuthGuard } = require('../auth/guards/jwt-auth.guard');

@ApiTags('channels')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('channels')
class ChannelsController {
  constructor(
    @Inject(ChannelsService)
    channelsService,
  ) {
    this.channelsService = channelsService;
  }

  @Post()
  @ApiOperation({ summary: 'Create a new channel' })
  @ApiResponse({ status: 201, description: 'Channel created successfully' })
  async create(@Body() createChannelDto, @Request() req) {
    return this.channelsService.create(createChannelDto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all channels in a workspace' })
  @ApiQuery({ name: 'workspaceId', required: true })
  @ApiResponse({ status: 200, description: 'List of channels' })
  async findAll(@Query('workspaceId') workspaceId, @Request() req) {
    return this.channelsService.findAll(workspaceId, req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get channel by ID' })
  @ApiResponse({ status: 200, description: 'Channel details' })
  @ApiResponse({ status: 404, description: 'Channel not found' })
  async findOne(@Param('id') id, @Request() req) {
    return this.channelsService.findOne(id, req.user.userId);
  }
}

module.exports = { ChannelsController };
