import { Expose, Type } from 'class-transformer';
import { UserDto } from '../user/UserDto.js';
import { SessionDto } from '../session/SessionDto.js';

export class AuthDto {
    @Expose()
    @Type(()=>UserDto)
    user: UserDto;
 
    @Expose()
    @Type(()=>SessionDto)
    session: SessionDto;

    @Expose()
    token: string;
}
