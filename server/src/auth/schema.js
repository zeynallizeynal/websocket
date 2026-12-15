import { z } from 'zod';

export const auth_signUpSchema = z.object({
    name: z.string().min(1, 'Required'),
    email: z.email("Invalid email").min(1, 'Required'),
    password: z.string().min(6, 'Min 6 chars required'),
});