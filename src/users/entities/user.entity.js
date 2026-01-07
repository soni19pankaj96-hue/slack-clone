const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
  JoinTable,
  CreateDateColumn,
  UpdateDateColumn,
} = require('typeorm');

@Entity('users')
class User {
  @PrimaryGeneratedColumn('uuid')
  id;

  @Column({ type: 'varchar', unique: true })
  email;

  @Column({ type: 'varchar' })
  password;

  @Column({ type: 'varchar' })
  name;

  @Column({ type: 'varchar', nullable: true })
  avatar;

  @ManyToMany(() => require('../../workspaces/entities/workspace.entity').Workspace, (workspace) => workspace.members)
  @JoinTable({
    name: 'user_workspaces',
    joinColumn: { name: 'userId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'workspaceId', referencedColumnName: 'id' },
  })
  workspaces;

  @CreateDateColumn()
  createdAt;

  @UpdateDateColumn()
  updatedAt;
}

module.exports = { User };
