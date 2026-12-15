import { db } from '../db.js';
import { session_insertSchema } from './schema.js';
import { WebSocketError, WebSocketErrors } from '../websocket/error.js';

export async function session_findAllQuery(userId) {
    if (!userId) {
        throw new Error('User id missing');
    }
    const res = await db.query('SELECT * FROM sessions WHERE user_id = $1', [
        userId,
    ]);
    return { rows: res.rows, rowCount: res.rowCount };
}

export async function session_insertQuery(payload) {
    const valid = session_insertSchema.parse(payload);
    const res = await db.query(
        'INSERT INTO sessions ' +
            '(user_id, token_hash, expires_at, ip_address, user_agent) ' +
            'VALUES ($1, $2, $3, $4, $5) ' +
            'RETURNING *',
        [
            valid.userId,
            valid.tokenHash,
            valid.expiresAt,
            valid.ipAddress,
            valid.userAgent,
        ],
    );

    if (res.rows === 0) {
        throw new WebSocketError(
            'Insertion failed',
            WebSocketErrors.DatabaseError,
        );
    }
    return res.rows[0];
}
