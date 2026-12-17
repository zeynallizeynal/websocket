import { IsEmail, IsNotEmpty, Min } from 'class-validator';

export class SignInDto {
    constructor(data: any) {
        this.email = data.email;
        this.password = data.password;
    }

    @IsEmail({}, { message: 'Invalid email' })
    email: string;

    @IsNotEmpty()
    @Min(1, { message: 'Required' })
    password: string;
}
