import { db } from '../db.js';
import { WebSocketError, WebSocketErrors } from '../websocket/error.js';

export async function user_findAllQuery() {
    const res = await db.query('SELECT * FROM users');
    return {
        rows: res.rows,
        rowCount: res.rowCount,
    };
}

export async function user_insertQuery(payload) {
    const res = await db.query(
        'INSERT INTO users (name, email, password) ' +
            'VALUES ($1, $2, $3) RETURNING *',
        [payload.name, payload.email, payload.password],
    );
    if (res.rows === 0) {
        throw new WebSocketError(
            'Insertion failed',
            WebSocketErrors.DatabaseError,
        );
    }
    return res.rows[0];
}

export const UserRepo = {
    async findAll() {
        const res = await db.query('SELECT * FROM users');
        return {
            rows: res.rows,
            rowCount: res.rowCount,
        };
    },
};
