const { Module } = require('@nestjs/common');
const { ConfigModule } = require('@nestjs/config');
const { TypeOrmModule } = require('@nestjs/typeorm');
const { ThrottlerModule } = require('@nestjs/throttler');
const { AppController } = require('./app.controller');
const { AppService } = require('./app.service');
const { AuthModule } = require('./auth/auth.module');
const { UsersModule } = require('./users/users.module');
const { WorkspacesModule } = require('./workspaces/workspaces.module');
const { ChannelsModule } = require('./channels/channels.module');
const { MessagesModule } = require('./messages/messages.module');
const { RedisModule } = require('./redis/redis.module');
const { getDatabaseConfig } = require('./config/database.config');

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: getDatabaseConfig,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    AuthModule,
    UsersModule,
    WorkspacesModule,
    ChannelsModule,
    MessagesModule,
    RedisModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
class AppModule {}
module.exports = { AppModule };
