const { Injectable, UnauthorizedException, Inject } = require('@nestjs/common');
const { JwtService } = require('@nestjs/jwt');
const bcrypt = require('bcrypt');
const { UsersService } = require('../users/users.service');

@Injectable()
class AuthService {
  constructor(
    @Inject(UsersService)
    usersService,
    @Inject(JwtService)
    jwtService,
  ) {
    this.usersService = usersService;
    this.jwtService = jwtService;
  }

  async register(registerDto) {
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = await this.usersService.create({
      ...registerDto,
      password: hashedPassword,
    });
    return this.generateToken(user.id, user.email);
  }

  async login(loginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateToken(user.id, user.email);
  }

  generateToken(userId, email) {
    const payload = { sub: userId, email };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: userId, email },
    };
  }
}

module.exports = { AuthService };
