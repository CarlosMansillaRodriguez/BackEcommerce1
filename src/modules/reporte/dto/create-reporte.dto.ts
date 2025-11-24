import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class PromptReporteDto {
  @IsString()
  @IsNotEmpty()
  prompt: string;

  @IsOptional()
  @IsString()
  descripcion?: string;
}