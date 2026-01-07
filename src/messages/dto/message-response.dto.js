const { ApiProperty } = require('@nestjs/swagger');

class MessageResponseDto {
  @ApiProperty()
  id;

  @ApiProperty()
  channelId;

  @ApiProperty()
  senderId;

  @ApiProperty()
  content;

  @ApiProperty()
  createdAt;

  @ApiProperty({ required: false })
  sender;
}

module.exports = { MessageResponseDto };
