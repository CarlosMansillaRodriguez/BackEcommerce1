import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Order } from './entities/order.entity';
import { OrderProduct } from './entities/orderProduct.entity';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';

import { AuthModule } from '../auth/auth.module';
import { ProductModule } from '../product/product.module';
import { Driver } from '../driver/entities/driver.entity';
import { DriverModule } from '../driver/driver.module';
import { FirebaseModule } from 'src/modules/firebase/firebase.module';
@Module({
  controllers: [OrderController],
  providers: [OrderService],
  imports: [
    TypeOrmModule.forFeature([Order, OrderProduct, Driver]),
    AuthModule,
    ProductModule,
    DriverModule,
    FirebaseModule, // ✅ <-- Necesario para usar FirebaseService
  ],
  exports: [OrderService],
})
export class OrderModule {}
