import crypto from 'node:crypto';

export async function generateSessionToken() {
    const rawToken = crypto.randomBytes(32).toString('base64url');

    const tokenHash = crypto
        .createHash('sha256')
        .update(rawToken)
        .digest('hex');

    return { rawToken, tokenHash };
}
