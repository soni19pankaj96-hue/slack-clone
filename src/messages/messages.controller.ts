import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('channel/:channelId')
  @ApiOperation({ summary: 'Get messages in a channel with pagination' })
  @ApiQuery({ name: 'cursor', required: false, description: 'Timestamp cursor for pagination' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of messages to fetch', type: Number })
  @ApiResponse({ status: 200, description: 'List of messages' })
  async findAll(
    @Param('channelId') channelId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
    @Request() req?: any,
  ) {
    return this.messagesService.findAll(channelId, req.user.userId, cursor, limit);
  }

  @Post(':messageId/read')
  @ApiOperation({ summary: 'Mark a message as read' })
  @ApiResponse({ status: 200, description: 'Message marked as read' })
  async markAsRead(@Param('messageId') messageId: string, @Request() req) {
    return this.messagesService.markAsRead(messageId, req.user.userId);
  }

  @Get(':messageId/read-receipts')
  @ApiOperation({ summary: 'Get read receipts for a message' })
  @ApiResponse({ status: 200, description: 'List of read receipts' })
  async getReadReceipts(@Param('messageId') messageId: string, @Request() req) {
    return this.messagesService.getReadReceipts(messageId, req.user.userId);
  }
}
