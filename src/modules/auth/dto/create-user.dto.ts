import { Transform } from "class-transformer";
import { IsEmail, IsNumber, IsOptional, IsPositive, IsString, MinLength } from "class-validator";

export class CreateUserDto {

    @Transform(({value})=>value.trim())
    @IsString()
    nombre:string;

    @Transform(({value})=>value.trim().toLowerCase())   
    @IsEmail()
    email:string;


    @Transform(({value})=>value.trim())
    @IsString()
    @MinLength(8)
    password:string;
    
    @IsOptional()
    isActive?:boolean;

    @IsOptional()
    @IsString()
    address?:string;

    @IsOptional()
    @IsString()
    ci?:string;

    @IsOptional()
    @IsString()
    phone?:string;

    @IsOptional()
    @IsString()
    imgUrl:string;
    
    @IsNumber()
    @IsPositive()
    roleId:number;


}
