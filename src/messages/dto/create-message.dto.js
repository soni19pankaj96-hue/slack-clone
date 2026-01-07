const { ApiProperty } = require('@nestjs/swagger');
const { IsString, IsUUID } = require('class-validator');

class CreateMessageDto {
  @ApiProperty({ example: 'Hello, everyone!' })
  @IsString()
  content;

  @ApiProperty({ example: 'channel-uuid' })
  @IsUUID()
  channelId;
}

module.exports = { CreateMessageDto };
