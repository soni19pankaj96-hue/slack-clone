import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional } from 'class-validator';

export class CreateChannelDto {
  @ApiProperty({ example: 'general' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'General discussion channel', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'workspace-uuid' })
  @IsUUID()
  workspaceId: string;
}
