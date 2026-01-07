const { ApiProperty } = require('@nestjs/swagger');
const { IsString, IsUUID, IsOptional } = require('class-validator');

class CreateChannelDto {
  @ApiProperty({ example: 'general' })
  @IsString()
  name;

  @ApiProperty({ example: 'General discussion channel', required: false })
  @IsString()
  @IsOptional()
  description;

  @ApiProperty({ example: 'workspace-uuid' })
  @IsUUID()
  workspaceId;
}

module.exports = { CreateChannelDto };
