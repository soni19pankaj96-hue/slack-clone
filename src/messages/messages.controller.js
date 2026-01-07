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
const { MessagesService } = require('./messages.service');
const { JwtAuthGuard } = require('../auth/guards/jwt-auth.guard');

@ApiTags('messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('messages')
class MessagesController {
  constructor(
    @Inject(MessagesService)
    messagesService,
  ) {
    this.messagesService = messagesService;
  }

  @Get('channel/:channelId')
  @ApiOperation({ summary: 'Get messages in a channel with pagination' })
  @ApiQuery({ name: 'cursor', required: false, description: 'Timestamp cursor for pagination' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of messages to fetch', type: Number })
  @ApiResponse({ status: 200, description: 'List of messages' })
  async findAll(
    @Param('channelId') channelId,
    @Query('cursor') cursor,
    @Query('limit') limit,
    @Request() req,
  ) {
    return this.messagesService.findAll(channelId, req.user.userId, cursor, limit);
  }

  @Post(':messageId/read')
  @ApiOperation({ summary: 'Mark a message as read' })
  @ApiResponse({ status: 200, description: 'Message marked as read' })
  async markAsRead(@Param('messageId') messageId, @Request() req) {
    return this.messagesService.markAsRead(messageId, req.user.userId);
  }

  @Get(':messageId/read-receipts')
  @ApiOperation({ summary: 'Get read receipts for a message' })
  @ApiResponse({ status: 200, description: 'List of read receipts' })
  async getReadReceipts(@Param('messageId') messageId, @Request() req) {
    return this.messagesService.getReadReceipts(messageId, req.user.userId);
  }
}

module.exports = { MessagesController };
