import { auth_signUpSchema } from './schema.js';
import { db } from '../db.js';
import { session_insertQuery } from '../session/query.js';
import { user_insertQuery } from '../user/query.js';
import { generateSessionToken } from '../session/util.js';
import { hashPassword } from './util.js';

export async function auth_signUp(payload) {
    const valid = auth_signUpSchema.parse(payload);
    try {
        await db.query('BEGIN');
        const user = await user_insertQuery({
            valid,
            password: hashPassword(valid.password),
        });
        const { rawToken, tokenHash } = await generateSessionToken();
        const session = await session_insertQuery({
            userId: user.id,
            tokenHash: tokenHash,
            expiresAt: new Date(new Date() + 5 * 60 * 1000),
        });
        return { rawToken, user, session };
    } catch (e) {
        await db.query('ROLLBACK');
        throw e;
    }
}
