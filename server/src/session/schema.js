import { z } from 'zod';

export const session_insertSchema = z.object({
    userId: z.uuidv7('Not valid id').min(1, 'Required'),
    tokenHash: z.string().min(1, 'Required'),
    expiresAt: z.iso.datetime('Invalid date').min(1, 'Required'),
    ipAddress: z.string().nullish(),
    userAgent: z.string().nullish(),
});
