import { Column, Entity, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { BaseEntity } from './BaseEntity.js';
import { User } from './User.js';

@Entity('sessions')
export class Session extends BaseEntity {
    @Column('varchar', { name: 'token_hash', unique: true })
    tokenHash: string;

    @Column('timestamptz', { name: 'expires_at' })
    expiresAt: Date;

    @Column('timestamptz', {
        name: 'last_active_at',
        default: () => 'CURRENT_TIMESTAMP',
    })
    lastActiveAt: Date;

    @Column('varchar', { name: 'ip_address', nullable: true })
    ipAddress?: string;

    @Column('varchar', { name: 'user_agent', nullable: true })
    userAgent?: string;

    @ManyToOne(() => User, (user) => user.sessions)
    @JoinColumn({ name: 'user_id' })
    user: Relation<User>;
}
