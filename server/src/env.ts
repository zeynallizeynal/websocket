import './load-env.js';

export const IS_DEV = getEnv('NODE_ENV') == 'development';

export function getEnv(key: string, fallback?: string) {
    const value = process.env[key];
    if (value == null && !fallback) {
        throw new Error(`[ENV] variable ${key} is missing`);
    }

    return value || fallback;
}
