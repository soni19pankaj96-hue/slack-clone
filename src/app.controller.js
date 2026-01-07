const { Controller, Get, Inject } = require('@nestjs/common');
const { ApiTags } = require('@nestjs/swagger');
const { AppService } = require('./app.service');

@ApiTags('health')
@Controller()
class AppController {
  constructor(
    @Inject(AppService)
    appService,
  ) {
    this.appService = appService;
  }

  @Get()
  getHello() {
    return this.appService.getHello();
  }

  @Get('health')
  healthCheck() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
module.exports = { AppController };
