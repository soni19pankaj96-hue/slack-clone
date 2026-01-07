const { Injectable } = require('@nestjs/common');

@Injectable()
class AppService {
  getHello() {
    return 'Slack Clone Backend API';
  }
}
module.exports = { AppService };
