import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReporteService } from './reporte.service';
import { ReporteController } from './reporte.controller';
import { Reporte } from './entities/reporte.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reporte]),
    AuthModule
  ],
  controllers: [ReporteController],
  providers: [ReporteService],
  exports: [
    TypeOrmModule,
    ReporteService,
  ],
})
export class ReporteModule {}