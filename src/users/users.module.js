const { Module } = require('@nestjs/common');
const { TypeOrmModule } = require('@nestjs/typeorm');
const { UsersService } = require('./users.service');
const { User } = require('./entities/user.entity');

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService],
  exports: [UsersService],
})
class UsersModule {}
module.exports = { UsersModule };
