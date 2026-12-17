import { hash, verify } from 'argon2';
import { SignUpDto } from '../dtos/auth/SignUpDto.js';
import { AppDataSource } from '../data-source.js';
import { User } from '../entities/User.js';
import { generateToken, hashToken } from '../utils/hash.js';
import { Session } from '../entities/Session.js';
import { addMinutes } from 'date-fns';
import { toInstance } from '../lib/transformer.js';
import { AuthDto } from '../dtos/auth/AuthDto.js';
import { WsError } from '../websocket/error.js';
import { SignInDto } from '../dtos/auth/SignInDto.js';

export class AuthService {
    static async signUp(payload: SignUpDto) {
        const res = await AppDataSource.transaction(async (manager) => {
            // check for existing user
            const found = await manager.findOneBy(User, {
                email: payload.email,
            });
            if (found != null) {
                throw new WsError('Email is already used');
            }

            const passHash = await hash(payload.password);
            const user = manager.create(User, {
                ...payload,
                password: passHash,
            });
            await manager.save(user);

            const token = generateToken();
            const session = manager.create(Session, {
                tokenHash: hashToken(token),
                user,
                expiresAt: addMinutes(new Date(), 5),
            });
            await manager.save(session);
            return toInstance(AuthDto, {
                userId: user.id,
                sessionId: session.id,
                sessionExpiresAt: session.expiresAt,
            });
        });
        return res;
    }
    
    static async signIn(payload: SignInDto) {
        const res = await AppDataSource.transaction(async (manager) => {
            // check for existing user
            const found = await manager.findOneBy(User, {
                email: payload.email,
            });
            if (found == null) {
                throw new WsError('User is not found');
            }

            const isMatch = await verify(found.password, payload.password);
            if (!isMatch) {
                throw new WsError('User is not found')
            }
            
            const token = generateToken();
            const session = manager.create(Session, {
                tokenHash: hashToken(token),
                user: found,
                expiresAt: addMinutes(new Date(), 5),
            });
            await manager.save(session);
            return toInstance(AuthDto, {
                userId: found.id,
                sessionId: session.id,
                sessionExpiresAt: session.expiresAt,
            });
        });
        return res;
    }
}
