import { Pool } from 'pg';
import { getEnv } from './env.js';
import { logger } from './logger.js';

export const db = new Pool({
    host: getEnv('POSTGRES_HOST'),
    user: getEnv('POSTGRES_USER'),
    password: getEnv('POSTGRES_PASSWORD'),
    database: getEnv('POSTGRES_DB'),
    max: 10,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 3000,
    maxUses: 7500,
    maxLifetimeSeconds: 3600,
    allowExitOnIdle: false,

    onConnect() {
        logger.info('[DATABASE] Connected to database');
    },
});

db.on('error', function dbErrorListener(err) {
    logger.error({ err }, '[DATABASE] Error occurred');
});
