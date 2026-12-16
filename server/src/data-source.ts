import { DataSource } from 'typeorm';
import { User } from './entities/User.js';
import { getEnv, IS_DEV } from './env.js';
import { Session } from './entities/Session.js';
import * as path from 'node:path';

export const AppDataSource = new DataSource({
    type: 'postgres',
    username: getEnv('POSTGRES_USER'),
    host: getEnv('POSTGRES_HOST'),
    password: getEnv('POSTGRES_PASSWORD'),
    database: getEnv('POSTGRES_DB'),
    port: 5432,
    logging: false,
    entities: [User, Session],
    migrations: [path.join(import.meta.dirname, 'migrations', '*{.ts,.js}')],
    logger: IS_DEV ? 'formatted-console' : 'advanced-console',
});
