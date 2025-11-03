import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { RecomendacionesController } from './recomendaciones.controller';
import { RecomendacionesService } from './recomendaciones.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  controllers: [RecomendacionesController],
  providers: [RecomendacionesService],
  imports: [AuthModule, HttpModule.register({
    timeout: 5000,
    maxRedirects: 5,
  })]
})
export class RecomendacionesModule {}
