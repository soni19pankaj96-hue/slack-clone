const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
  OneToMany,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} = require('typeorm');

@Entity('workspaces')
class Workspace {
  @PrimaryGeneratedColumn('uuid')
  id;

  @Column({ type: 'varchar' })
  name;

  @Column({ type: 'text', nullable: true })
  description;

  @Column({ type: 'uuid' })
  ownerId;

  @ManyToOne(() => require('../../users/entities/user.entity').User)
  @JoinColumn({ name: 'ownerId' })
  owner;

  @ManyToMany(() => require('../../users/entities/user.entity').User, (user) => user.workspaces)
  members;

  @OneToMany(() => require('../../channels/entities/channel.entity').Channel, (channel) => channel.workspace)
  channels;

  @CreateDateColumn()
  createdAt;

  @UpdateDateColumn()
  updatedAt;
}

module.exports = { Workspace };
