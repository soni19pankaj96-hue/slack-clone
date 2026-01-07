import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateWorkspaceDto {
  @ApiProperty({ example: 'My Workspace' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Workspace description', required: false })
  @IsString()
  @IsOptional()
  description?: string;
}
