import { Transform } from "class-transformer";
import { IsAlpha, IsEmail, IsString, MinLength } from "class-validator";


export class LoginUserDto{
    @Transform(({value})=>value.trim().toLowerCase())
    @IsEmail()
    email:string;


    @Transform(({value})=>value.trim())
    @IsString()
    @MinLength(8)
    password:string;
}
