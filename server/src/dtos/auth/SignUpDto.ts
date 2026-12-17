import { IsEmail, IsNotEmpty, Length, Min } from 'class-validator';

export class SignUpDto {
    constructor(data: any) {
        this.name = data.name;
        this.email = data.email;
        this.password = data.password;
    }

    @IsNotEmpty()
    @Min(3, { message: 'Minimum 3 characters required' })
    name: string;

    @IsEmail({}, { message: 'Invalid email' })
    email: string;

    @IsNotEmpty()
    @Min(6, { message: 'Minimum 6 characters required' })
    password: string;
}
