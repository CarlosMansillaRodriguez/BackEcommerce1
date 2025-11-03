import { IsString } from "class-validator";

export class CreateMailDto {
 
    @IsString()
    to: string;

    @IsString()
    username: string;

    @IsString()
    verificationLink: string;

}
