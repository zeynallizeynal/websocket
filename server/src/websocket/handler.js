import { signIn, signUp } from '../auth/auth.js';
import { signInSchema, signUpSchema } from '../auth/schema.js';

export const ws_handlers = {
    'auth.signup': {
        auth: true,
        schema: signUpSchema,
        async handle(ctx, payload) {
            const { rawToken, session, user } = await signUp(payload);
            ctx.conn.authenticate(session, user);
            return { userId: user.id, sessionToken: rawToken };
        },
    },
    'auth.signin': {
        auth: true,
        schema: signInSchema,
        async handle(ctx, payload) {
            const { rawToken, session, user } = await signIn(payload);
            ctx.conn.authenticate(session, user);
            return { userId: user.id, sessionToken: rawToken };
        },
    },
};
