import { signInSchema, signUpSchema } from './schema.js';
import { db } from '../db.js';
import { session_insertQuery } from '../session/query.js';
import { findUserByEmailQuery, user_insertQuery } from '../user/query.js';
import { generateSessionToken } from '../session/util.js';
import { hashPassword, verifyPassword } from './util.js';

export async function signUp(payload) {
    const valid = signUpSchema.parse(payload);
    try {
        await db.query('BEGIN');
        const user = await user_insertQuery({
            ...valid,
            password: await hashPassword(valid.password),
        });
        const { rawToken, tokenHash } = await generateSessionToken();
        const session = await session_insertQuery({
            userId: user.id,
            tokenHash: tokenHash,
            expiresAt: new Date(new Date() + 5 * 60 * 1000).toISOString(),
        });
        return {
            rawToken,
            user: {
                id: user.id,
            },
            session: {
                id: session.id,
                expiresAt: session.expiresAt,
            },
        };
    } catch (e) {
        await db.query('ROLLBACK');
        throw e;
    }
}

export async function signIn(payload) {
    const valid = signInSchema.parse(payload);
    try {
        await db.query('BEGIN');
        const user = await findUserByEmailQuery(valid.email);
        const isMatch = await verifyPassword(user.password, valid.password);
        if (!isMatch) {
            throw new Error('Wrong credentials');
        }
        const { rawToken, tokenHash } = await generateSessionToken();
        const session = await session_insertQuery({
            userId: user.id,
            tokenHash,
            expiresAt: new Date(new Date() + 5 * 60 * 1000),
        });
        return {
            rawToken,
            user: {
                id: user.id,
            },
            session: {
                id: session.id,
                expiresAt: session.expiresAt,
            },
        };
    } catch (e) {
        await db.query('ROLLBACK');
        throw e;
    }
}
