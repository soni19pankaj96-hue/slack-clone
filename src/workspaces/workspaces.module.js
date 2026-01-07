const { Module } = require('@nestjs/common');
const { TypeOrmModule } = require('@nestjs/typeorm');
const { WorkspacesService } = require('./workspaces.service');
const { WorkspacesController } = require('./workspaces.controller');
const { Workspace } = require('./entities/workspace.entity');

@Module({
  imports: [TypeOrmModule.forFeature([Workspace])],
  controllers: [WorkspacesController],
  providers: [WorkspacesService],
  exports: [WorkspacesService],
})
class WorkspacesModule {}
module.exports = { WorkspacesModule };
