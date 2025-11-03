import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString, MinLength } from "class-validator";


export class CreateBitacoraDto {

    @ApiProperty({
        description:'ip del usuario',
        example:'192.168.1.1'
    })
    @IsString()
    @IsNotEmpty()
    ip:string;


    @ApiProperty({
        description:'accion del usuario',
        example:'INICIO SESION'
    })
    @IsString()
    accion:string
    

    @ApiProperty({
        description:'id del usuario',
        example:'object:user'
    })
    @IsNumber()
    userId:number;
}
