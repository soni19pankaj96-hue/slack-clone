const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
  Unique,
} = require('typeorm');

@Entity('read_receipts')
@Unique(['messageId', 'userId'])
@Index(['channelId', 'userId'])
class ReadReceipt {
  @PrimaryGeneratedColumn('uuid')
  id;

  @Column('uuid')
  messageId;

  @Column('uuid')
  userId;

  @Column('uuid')
  channelId;

  @ManyToOne(() => require('./message.entity').Message, (message) => message.readReceipts)
  @JoinColumn({ name: 'messageId' })
  message;

  @ManyToOne(() => require('../../users/entities/user.entity').User)
  @JoinColumn({ name: 'userId' })
  user;

  @CreateDateColumn()
  readAt;
}

module.exports = { ReadReceipt };
