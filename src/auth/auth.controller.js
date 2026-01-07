const { Controller, Post, Body, Inject } = require('@nestjs/common');
const { ApiTags, ApiOperation, ApiResponse } = require('@nestjs/swagger');
const { AuthService } = require('./auth.service');

@ApiTags('auth')
@Controller('auth')
class AuthController {
  constructor(
    @Inject(AuthService)
    authService,
  ) {
    this.authService = authService;
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async register(@Body() registerDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async login(@Body() loginDto) {
    return this.authService.login(loginDto);
  }
}

module.exports = { AuthController };
