import crypto from 'node:crypto';
import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn, type Relation } from 'typeorm';
import { UserEntity } from './UserEntity.js';

@Entity({name: 'resources'})
export class ResourceEntity {
    @PrimaryColumn({type: 'varchar', length: 255})
    id: string = crypto.randomUUID({disableEntropyCache: false});

    @Column({name: 'name', type: 'varchar', length: 255})
    name!: string;

    @Column({name: 'unit', type: 'varchar', length: 255})
    unit!: string;

    @Column({name: 'last_value_changed_at', type: 'timestamp with time zone'})
    lastValueChangedAt!: Date;

    @Column({name: 'value', type: 'double precision'})
    value!: number;

    @ManyToOne(() => UserEntity, {onDelete: 'CASCADE'})
    @JoinColumn({name: 'owner_id'})
    owner!: Relation<UserEntity>;
}