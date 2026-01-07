const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  Index,
} = require('typeorm');

@Entity('messages')
@Index(['channelId', 'createdAt'])
class Message {
  @PrimaryGeneratedColumn('uuid')
  id;

  @Column('uuid')
  channelId;

  @Column('uuid')
  senderId;

  @Column('text')
  content;

  @ManyToOne(() => require('../../channels/entities/channel.entity').Channel, (channel) => channel.messages)
  @JoinColumn({ name: 'channelId' })
  channel;

  @ManyToOne(() => require('../../users/entities/user.entity').User)
  @JoinColumn({ name: 'senderId' })
  sender;

  @OneToMany(() => require('./read-receipt.entity').ReadReceipt, (receipt) => receipt.message)
  readReceipts;

  @CreateDateColumn()
  createdAt;
}

module.exports = { Message };
