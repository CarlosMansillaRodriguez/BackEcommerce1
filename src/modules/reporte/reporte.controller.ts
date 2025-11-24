import { Body, Controller, Post } from '@nestjs/common';
import { ReporteService } from './reporte.service';
import { PromptReporteDto } from './dto/create-reporte.dto';

@Controller('reportes')
export class ReporteController {
  constructor(private readonly reporteService: ReporteService) {}

  @Post('sql')
  async generarReporte(@Body() dto: PromptReporteDto) {
    return this.reporteService.generarConsulta(dto.prompt);
  }
}