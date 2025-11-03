import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateCategoryDto {

    @ApiProperty({
        description: 'Nombre de la categoria',
        required: true,
        maxLength:50,
        example: 'Audifonos'
    })
    @Transform(({value})=>value.trim())
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    name:string;


    @ApiProperty({
        description: 'descripcion de la categoria',
        required: false,
        example:'Audifonos de diferetes dispositivos'
    })
    @IsOptional()
    @IsString()
    description?:string;


}
