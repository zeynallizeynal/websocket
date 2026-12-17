import { Expose, Type } from 'class-transformer';
import { UserDto } from '../user/UserDto.js';
import { SessionDto } from '../session/SessionDto.js';

export class AuthDto {
    @Expose()
    userId: string;

    @Expose()
    sessionId: string;

    @Expose()
    sessionExpiresAt: Date;
}
 