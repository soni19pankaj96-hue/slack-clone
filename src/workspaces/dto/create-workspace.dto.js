const { ApiProperty } = require('@nestjs/swagger');
const { IsString, IsOptional } = require('class-validator');

class CreateWorkspaceDto {
  @ApiProperty({ example: 'My Workspace' })
  @IsString()
  name;

  @ApiProperty({ example: 'Workspace description', required: false })
  @IsString()
  @IsOptional()
  description;
}

module.exports = { CreateWorkspaceDto };
