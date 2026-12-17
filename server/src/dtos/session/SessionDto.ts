import { Expose, Type } from 'class-transformer';
import { UserDto } from '../user/UserDto.js';

export class SessionDto {
    @Expose() id: string;

    @Expose()
    @Type(() => UserDto)
    user: UserDto;

    @Expose()
    expiresAt: Date;

    @Expose()
    createdAt: Date;

    @Expose()
    lastActiveAt: Date;
}
