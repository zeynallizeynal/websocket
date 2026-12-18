import {
    wsSignInHandler,
    wsSignOutHandler,
    wsSignUpHandler,
} from '../dtos/auth/ws-handler.js';
import { Connection } from './connection.js';

export const HandlerTypes = [
    'info',
    'profile',
    'auth.signout',
    'auth.signin',
    'auth.signup',
] as const;
export type HandlerType = (typeof HandlerTypes)[number];

export const WsHandlers = {
    info: {
        auth: false,
        async handle(conn) {
            conn.success({
                type: 'info.ok',
                message: 'Info message',
            });
        },
    },
    profile: {
        auth: true,
        async handle(conn) {
            conn.success({
                type: 'profile.ok',
                message: 'Profile request successful',
            });
        },
    },
    'auth.signout': {
        auth: true,
        handle: wsSignOutHandler,
    },
    'auth.signup': {
        auth: false,
        handle: wsSignUpHandler,
    },
    'auth.signin': {
        auth: false,
        handle: wsSignInHandler,
    },
} satisfies Record<
    HandlerType,
    { auth: boolean; handle(conn: Connection, payload: unknown): Promise<void> }
>;
