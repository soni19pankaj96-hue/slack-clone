import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Channel } from '../../channels/entities/channel.entity';
import { User } from '../../users/entities/user.entity';
import { ReadReceipt } from './read-receipt.entity';

@Entity('messages')
@Index(['channelId', 'createdAt'])
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  channelId: string;

  @Column('uuid')
  senderId: string;

  @Column('text')
  content: string;

  @ManyToOne(() => Channel, (channel) => channel.messages)
  @JoinColumn({ name: 'channelId' })
  channel: Channel;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'senderId' })
  sender: User;

  @OneToMany(() => ReadReceipt, (receipt) => receipt.message)
  readReceipts: ReadReceipt[];

  @CreateDateColumn()
  createdAt: Date;
}
