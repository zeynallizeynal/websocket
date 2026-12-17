import { hash } from 'argon2';
import { SignUpDto } from '../dtos/auth/SignUpDto.js';
import { AppDataSource } from '../data-source.js';
import { User } from '../entities/User.js';
import { generateToken, hashToken } from '../utils/hash-utils.js';
import { Session } from '../entities/Session.js';
import { addMinutes } from 'date-fns';
import { toInstance } from '../lib/transformer.js';
import { AuthDto } from '../dtos/auth/AuthDto.js';

export class AuthService {
    static async signUp(payload: SignUpDto) {
        const res = await AppDataSource.transaction(async (manager) => {
            // check for existing user
            const found = await manager.findOneBy(User, {
                email: payload.email,
            });
            if (found != null) {
                throw new Error('Email is already used');
            }

            const passHash = await hash(payload.password);
            const user = manager.create(User, {
                ...payload,
                password: passHash,
            });
            const token = generateToken();
            const session = manager.create(Session, {
                tokenHash: hashToken(token),
                user,
                expiresAt: addMinutes(new Date(), 5),
            });
            await manager.save(user);
            await manager.save(session);
            return toInstance(AuthDto, {
                user,
                session,
            });
        });
        return res;
    }
}
