import { Column, Entity, OneToMany, UpdateDateColumn } from 'typeorm';
import { BaseEntity } from './BaseEntity.js';
import { Session } from './Session.js';

@Entity('users')
export class User extends BaseEntity {
    @Column('varchar')
    name: string;

    @Column('varchar', { unique: true })
    email: string;

    @Column('varchar')
    password: string;

    @UpdateDateColumn({ nullable: true, name: 'updated_at' })
    updatedAt: Date;

    @OneToMany(() => Session, (session) => session.user, {cascade: true})
    sessions: Session[];
}
