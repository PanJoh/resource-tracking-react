import 'dotenv/config';
import process from 'node:process';
import { DataSource } from 'typeorm';
import { UserEntity } from './entities/UserEntity.js';
import { ResourceEntity } from './entities/Resource.js';
import { createTypeOrmModule } from '@panjoh/inversify-typeorm';

export const DataSourceToken = Symbol('data-source-token');

export const typeOrmModule = createTypeOrmModule({
    type: 'postgres',
    host: process.env.POSTGRES_HOST ?? 'localhost',
    port: Number(process.env.POSTGRES_PASSWORD) ?? 5432,
    database: process.env.POSTGRES_DATABASE ?? 'resource-tracking',
    username: process.env.POSTGRES_USERNAME ?? 'resource-tracking',
    password: process.env.POSTGRES_PASSWORD ?? 'resource-tracking-pwd',
    synchronize: process.env.NODE_ENV === 'development' || process.env.DB_SYNC === 'true',
}, [UserEntity, ResourceEntity]);

// export const dataSource = new DataSource({
//     type: 'postgres',
//     host: process.env.POSTGRES_HOST ?? 'localhost',
//     port: Number(process.env.POSTGRES_PORT) ?? 5432,
//     database: process.env.POSTGRES_DATABASE ?? 'resource-tracking',
//     username: process.env.POSTGRES_USERNAME ?? 'resource-tracking',
//     password: process.env.POSTGRES_PASSWORD ?? 'resource-tracking-pwd',
//     entities: [UserEntity, ResourceEntity],
//     synchronize: process.env.NODE_ENV === 'devlopment',
// });