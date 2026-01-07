const { ApiProperty } = require('@nestjs/swagger');
const { IsEmail, IsString, MinLength } = require('class-validator');

class LoginDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  password;
}

module.exports = { LoginDto };
