const { Injectable } = require('@nestjs/common');
const { InjectRepository } = require('@nestjs/typeorm');
const { Repository } = require('typeorm');
const { User } = require('./entities/user.entity');

@Injectable()
class UsersService {
  constructor(
    @InjectRepository(User)
    usersRepository,
  ) {
    this.usersRepository = usersRepository;
  }

  async create(userData) {
    const user = this.usersRepository.create(userData);
    return this.usersRepository.save(user);
  }

  async findOne(id) {
    return this.usersRepository.findOne({
      where: { id },
      relations: ['workspaces'],
    });
  }

  async findByEmail(email) {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['workspaces'],
    });
  }

  async findAll() {
    return this.usersRepository.find();
  }
}

module.exports = { UsersService };
