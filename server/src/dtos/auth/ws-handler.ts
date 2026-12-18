import { validateOrReject } from 'class-validator';
import { Connection } from '../../websocket/connection.js';
import { SignInDto } from './SignInDto.js';
import { AuthService } from '../../services/AuthService.js';
import { SignUpDto } from './SignUpDto.js';

export async function wsSignInHandler(conn: Connection, payload: unknown) {
    const valid = new SignInDto(payload);
    await validateOrReject(valid);

    // validation passed
    const res = await AuthService.signIn(valid);

    conn.authenticate(
        { expiresAt: res.session.expiresAt, id: res.session.id },
        { id: res.user.id },
    );
    conn.success({
        type: 'auth.signIn',
        data: {
            user: res.user,
            session: res.token,
        },
    });
}

export async function wsSignUpHandler(conn: Connection, payload: unknown) {
    const valid = new SignUpDto(payload);
    await validateOrReject(valid);

    // validation passed
    const res = await AuthService.signUp(valid);
    conn.authenticate(
        { expiresAt: res.session.expiresAt, id: res.session.id },
        { id: res.user.id },
    );
    conn.send({
        type: 'auth.signUp',
        data: {
            user: res.user,
            session: res.token,
        },
    });
}

export async function wsSignOutHandler(conn: Connection, payload: unknown) {
    conn.logout();
    conn.success({
        type: 'auth.signout.ok',
        message: 'Signed out',
    });
}
