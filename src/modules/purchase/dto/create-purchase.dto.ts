// create-compra.dto.ts
import { IsNumber, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class PurchaseDetailDto  {
  @IsNumber()
  productoId: number;

  @IsNumber()
  cantidad: number;

  @IsNumber()
  precioUnitario: number;
}

export class CreatePurchaseDto  {
  @IsNumber()
  proveedorId: number;

  @IsOptional()
  observacion?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PurchaseDetailDto )
  detalles: PurchaseDetailDto [];
}
