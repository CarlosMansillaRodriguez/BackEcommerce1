import { IsString, IsBoolean, IsNumber } from 'class-validator';

export class CreateDriverDto {
  @IsString()
  license: string;

  @IsString()
  phone: string;

  @IsString()
  vehicle: string;

  @IsBoolean()
  active: boolean = true;

  @IsNumber()
  userId: number; // FK del usuario que será chofer
}
