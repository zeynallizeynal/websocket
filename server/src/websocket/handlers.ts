import { validate, validateOrReject, ValidationError } from 'class-validator';
import { SignUpDto } from '../dtos/auth/SignUpDto.js';
import { AuthService } from '../services/AuthService.js';
import { Connection } from './connection.js';
import { SignInDto } from '../dtos/auth/SignInDto.js';

export const WsHandlers = {
    'auth.signUp': {
        auth: false,
        async handle(conn: Connection, payload: unknown) {
            const valid = new SignUpDto(payload);
            await validateOrReject(valid);

            // validation passed
            const res = await AuthService.signUp(valid);
            conn.send({
                type: 'auth.signUp',
                data: res,
            });
        },
    },
    'auth.signIn': {
        auth: false,
        async handle(conn: Connection, payload: unknown) {
            const valid = new SignInDto(payload);
            await validateOrReject(valid);

            // validation passed
            const res = await AuthService.signIn(valid);
            conn.send({
                type: 'auth.signIn',
                data: res,
            });
        },
    },
};
