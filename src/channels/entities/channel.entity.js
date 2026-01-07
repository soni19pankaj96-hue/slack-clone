const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  ManyToMany,
  OneToMany,
  JoinColumn,
  JoinTable,
  CreateDateColumn,
  UpdateDateColumn,
} = require('typeorm');

@Entity('channels')
class Channel {
  @PrimaryGeneratedColumn('uuid')
  id;

  @Column({ type: 'varchar' })
  name;

  @Column({ type: 'text', nullable: true })
  description;

  @Column({ type: 'uuid' })
  workspaceId;

  @ManyToOne(() => require('../../workspaces/entities/workspace.entity').Workspace, (workspace) => workspace.channels)
  @JoinColumn({ name: 'workspaceId' })
  workspace;

  @ManyToMany(() => require('../../users/entities/user.entity').User)
  @JoinTable({
    name: 'channel_members',
    joinColumn: { name: 'channelId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'userId', referencedColumnName: 'id' },
  })
  members;

  @OneToMany(() => require('../../messages/entities/message.entity').Message, (message) => message.channel)
  messages;

  @CreateDateColumn()
  createdAt;

  @UpdateDateColumn()
  updatedAt;
}

module.exports = { Channel };
