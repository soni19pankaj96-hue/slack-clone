import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CreateMessageDto {
  @ApiProperty({ example: 'Hello, everyone!' })
  @IsString()
  content: string;

  @ApiProperty({ example: 'channel-uuid' })
  @IsUUID()
  channelId: string;
}
