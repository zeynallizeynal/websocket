import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

export async function hashPassword(str) {
    const salt = randomBytes(16).toString('hex');
    const derivedKey = await scryptAsync(str, salt, 64);
    return `${salt}:${derivedKey.toString('hex')}`;
}

export async function verifyPassword(hash, plain) {
    const [salt, key] = hash.split(':');
    const keyBuffer = Buffer.from(key, 'hex');
    const derivedKey = await scryptAsync(plain, salt, 64);

    return timingSafeEqual(keyBuffer, derivedKey);
}
