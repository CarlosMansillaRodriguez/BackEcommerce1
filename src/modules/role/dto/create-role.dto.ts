import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsString, MaxLength, MinLength } from "class-validator";

export class CreateRoleDto {

    @ApiProperty({
        description: 'nombre del rol',
        example: 'CLIENTE',
        required:true,
    })
    @Transform(({value})=>value.toUpperCase().trim())
    @IsString()
    @MinLength(1)
    @MaxLength(15)
    nombre:string;
}
