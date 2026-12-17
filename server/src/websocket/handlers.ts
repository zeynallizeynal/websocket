import { validate } from 'class-validator';
import { SignUpDto } from '../dtos/auth/SignUpDto.js';
import { AuthService } from '../services/AuthService.js';
import { Connection } from './connection.js';

export const WsHandlers = {
    'auth.signUp': {
        auth: false,
        async handle(conn: Connection, payload: unknown) {
            const valid = new SignUpDto(payload);
            const errors = await validate(valid);
            if (errors.length > 0) {
                // validation failed
                conn.send({
                    type: 'error',
                    message: 'Validation failed',
                    errors: errors.flatMap(
                        (e) => e.constraints && Object.values(e.constraints),
                    ),
                });
            } else {
                // validation passed
                const res = await AuthService.signUp(valid);
                conn.send({
                    type: 'auth.signUp',
                    data: {
                        res,
                    },
                });
            }
        },
    },
};
