import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MinLength } from "class-validator";

export class CreateProductDto {

    @ApiProperty({
        description: 'Nombre del producto',
        required:true,
        example: 'audifonos'
        
    })
    @IsString()
    @IsNotEmpty()
    name:string;


    @ApiProperty({
        description: 'Descipcion del producto',
        required: true,
        example: 'producto con muy buenas caracteristicas'
    })
    @IsString()
    @IsNotEmpty()
    description:string;


    @ApiProperty({
        description: 'Precio del producto',
        required: true,
        example: 220.0
    })
    @IsNumber()
    @IsPositive()
    price:number;



   @ApiProperty({
        description: 'Stock del producto',
        required: false,
        example: 10
    })
    @IsOptional()
    @IsNumber()
    @IsPositive()
    stock?:number;


    @ApiProperty({
        description: 'Stock minimo del producto',
        required: false,
        example: 10
    })
    @IsOptional()
    @IsNumber()
    @IsPositive()
    stock_minimo?:number;



    @ApiProperty({
        description: 'Url de img del producto',
        required:true,
        example: 'https://img/url'
    })
    @IsString()
    @IsNotEmpty()
    urlImage:string;

    @ApiProperty({
        description: 'Id de una categoria existente',
        required:true,
        example: '2'
    })
    @IsNumber() 
    @IsPositive()
    categoryId:number;

}
