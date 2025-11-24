import { Module } from '@nestjs/common';
import { PurchaseService } from './purchase.service';
import { PurchaseController } from './purchase.controller';
import { Purchase } from './entities/purchase.entity';
import { PurchaseDetail } from './entities/purchase-detail.entity';
import { Provider } from '../provider/entities/provider.entity';
import { Product } from '../product/entities/product.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PurchasePdfService } from './pdf/purchase-pdf.service';



@Module({
  imports: [TypeOrmModule.forFeature([Purchase, PurchaseDetail, Provider, Product])],
  controllers: [PurchaseController],
  providers: [PurchaseService, PurchasePdfService],
})
export class PurchaseModule {}
