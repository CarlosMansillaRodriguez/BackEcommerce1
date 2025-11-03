import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class CreateProviderDto {


    @ApiProperty({
        description:'correo del proveedor',
        example: 'proveedor@gmail.com',
        required: true,
    })
    @Transform(({value})=>value.trim().toLowerCase())
    @IsEmail()
    email:string;




   @ApiProperty({
        description: 'nombre de la empresa proveedora',
        example: 'KUNNUP',
        required: true,
    })
    @Transform(({value})=>value.trim())
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    name:string;




    @ApiProperty({
        description: 'numero telefonico del proveedor',
        example: '14487844',
        required: true,
    })
    @Transform(({value})=>value.trim())
    @IsString()
    @MinLength(8)
    @MaxLength(10)
    telephone:string



    @ApiProperty({
        description: 'ubicacion de la empresa proveedora',
        example: 'Calle Charcas - China',
        required: true,
    })
    @Transform(({value})=>value.trim())
    @IsString()
    direccion:string;

}
