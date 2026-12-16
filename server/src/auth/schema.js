import { z } from 'zod';

export const signUpSchema = z.object({
    name: z.string().min(1, 'Required'),
    email: z.email('Invalid email').min(1, 'Required'),
    password: z.string().min(6, 'Min 6 chars required'),
});

export const signInSchema = z.object({
    email: z.email('Invalid email').min(1, 'Required'),
    password: z.string().min(1, 'Required'),
});
