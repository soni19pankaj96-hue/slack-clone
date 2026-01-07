const { Injectable, UnauthorizedException, Inject } = require('@nestjs/common');
const { PassportStrategy } = require('@nestjs/passport');
const { ExtractJwt, Strategy } = require('passport-jwt');
const { UsersService } = require('../../users/users.service');

@Injectable()
class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject(UsersService)
    usersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key',
    });
    this.usersService = usersService;
  }

  async validate(payload) {
    const user = await this.usersService.findOne(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return { userId: user.id, email: user.email };
  }
}

module.exports = { JwtStrategy };
