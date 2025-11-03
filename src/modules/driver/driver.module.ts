import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DriverController } from './driver.controller';
import { DriverService } from './driver.service';
import { Driver } from './entities/driver.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Order } from '../order/entities/order.entity'; // 👈 importa la entidad Order
import { DriverGateway } from './driver.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([Driver, Usuario, Order]), // 👈 incluye Order
  ],
  controllers: [DriverController],
  providers: [DriverService, DriverGateway],
  exports: [DriverService, DriverGateway], // ✅ 👈 AGREGA AQUÍ el Gateway
})
export class DriverModule {}
