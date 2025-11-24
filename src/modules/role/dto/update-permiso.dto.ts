import { IsArray, IsBoolean, IsNumber, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class PermisoDto {
    @ApiProperty({ example: 1 })
    @IsNumber()
    id: number;

    @ApiProperty({ example: 'CREAR_CATEGORIA' })
    @IsString()
    nombre: string;

    @ApiProperty({ example: true })
    @IsBoolean()
    status: boolean;
}

export class UpdateRolePermissionsDto {
    @ApiProperty({ example: 1 })
    @IsNumber()
    id: number;

    @ApiProperty({ example: 'ADMINISTRADOR' })
    @IsString()
    nombre: string;

    @ApiProperty({ type: [PermisoDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => PermisoDto)
    permisos: PermisoDto[];
}