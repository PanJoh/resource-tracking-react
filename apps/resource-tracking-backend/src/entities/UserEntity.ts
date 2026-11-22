import { Entity, Column, PrimaryColumn, OneToMany, type Relation } from 'typeorm';
import crypto from 'node:crypto';
import { ResourceEntity } from './Resource.js';

@Entity({name: 'users'})
export class UserEntity {
    @PrimaryColumn({type: 'varchar', length: 255})
    id: string = crypto.randomUUID({disableEntropyCache: true});

    @Column({name: 'username', type: 'varchar', length: 255, unique: true})
    username!: string;

    @Column({name: 'password', type: 'varchar', length: 255})
    password!: string;

    @Column({name: 'first_name', type: 'varchar', length: 255})
    firstName?: string

    @Column({name: 'family_name', type: 'varchar', length: 255})
    familyName!: string;

    @Column({name: 'display_name', type: 'varchar', length: 255})
    displayName!: string;

    @Column({name: 'email', type: 'varchar', length: 255})
    email!: string;

    @OneToMany(() => ResourceEntity, (resource) => resource.owner)
    resources!: Relation<ResourceEntity>[];
}