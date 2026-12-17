import { IsEmail, IsNotEmpty, Length, Min, MinLength } from 'class-validator';

export class SignUpDto {
    constructor(data: any) {
        this.name = data?.name;
        this.email = data?.email;
        this.password = data?.password;
    }

    @IsNotEmpty()
    @MinLength(3, { message: 'Minimum 3 characters required' })
    name: string;

    @IsNotEmpty()
    @IsEmail({}, { message: 'Invalid email' })
    email: string;

    @IsNotEmpty()
    @MinLength(6, { message: 'Minimum 6 characters required' })
    password: string;
}
