import { IsEmail, IsNotEmpty } from 'class-validator';

export class SignInDto {
    constructor(data: any) {
        this.email = data?.email;
        this.password = data?.password;
    }

    @IsNotEmpty()
    @IsEmail({}, { message: 'Invalid email' })
    email: string;

    @IsNotEmpty()
    password: string;
}
