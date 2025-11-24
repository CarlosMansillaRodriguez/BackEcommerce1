import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DescuentoService } from './descuento.service';
import { DescuentoController } from './descuento.controller';
import { Descuento } from './entities/descuento.entity';
import { ProductModule } from '../product/product.module';

@Module({
  controllers: [DescuentoController],
  providers: [DescuentoService],
  imports: [
    TypeOrmModule.forFeature([Descuento]),
    ProductModule,
  ]
})
export class DescuentoModule {}
