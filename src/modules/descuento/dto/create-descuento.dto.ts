import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsPositive, IsBoolean, IsOptional, Min, Max, IsDate } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateDescuentoDto {
    @ApiProperty({ 
        example: 1, 
        description: 'ID del producto al que se aplicará el descuento' 
    })
    @IsNumber()
    @IsPositive()
    productoId: number;

    @ApiProperty({ 
        example: 25.5, 
        description: 'Porcentaje de descuento (0-100)',
        minimum: 0,
        maximum: 100
    })
    @IsNumber()
    @Min(0)
    @Max(100)
    porcentaje: number;

    @ApiProperty({ 
        example: 100.00, 
        description: 'Precio original del producto',
        minimum: 0.01
    })
    @IsNumber()
    @IsPositive()
    precio: number;

    @ApiProperty({ 
        example: '2025-11-01T00:00:00.000Z', 
        description: 'Fecha y hora de inicio del descuento',
        type: 'string',
        format: 'date-time'
    })
    @IsDate()
    @Transform(({ value }) => new Date(value))
    fechaInicio: Date;

    @ApiProperty({ 
        example: '2025-11-30T23:59:59.000Z', 
        description: 'Fecha y hora de fin del descuento',
        type: 'string',
        format: 'date-time'
    })
    @IsDate()
    @Transform(({ value }) => new Date(value))
    fechaFin: Date;

    @ApiProperty({ 
        example: true, 
        description: 'Estado del descuento (activo/inactivo)',
        required: false,
        default: true
    })
    @IsBoolean()
    @IsOptional()
    estado?: boolean = true;

}
