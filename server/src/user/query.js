import { db } from '../db.js';
import { WsError } from '../websocket/error.js';

export async function user_findAllQuery() {
    const res = await db.query('SELECT * FROM users');
    return {
        rows: res.rows,
        rowCount: res.rowCount,
    };
}

export async function user_insertQuery(payload) {
    console.log(payload);
    const res = await db.query(
        'INSERT INTO users (name, email, password) ' +
            'VALUES ($1, $2, $3) RETURNING *',
        [payload.name, payload.email, payload.password],
    );
    if (res.rowCount === 0) {
        throw new WsError('[DATABASE] Insertion failed');
    }
    return res.rows[0];
}

export async function findUserByEmailQuery(email) {
    const res = await db.query('SELECT * FROM users WHERE email = $1', email);
    if (res.rowCount === 0) {
        throw new WsError('Record not found');
    }
    return res.rows[0];
}
