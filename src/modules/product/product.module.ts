import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Product } from './entities/product.entity';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { CategoryModule } from '../category/category.module';
import { Auth } from '../auth/decorator/auth.decorator';
import { AuthModule } from '../auth/auth.module';
import { Bitacora } from '../bitacora/entities/bitacora.entity';
import { BitacoraModule } from '../bitacora/bitacora.module';

@Module({
  controllers: [ProductController],
  providers: [ProductService],
  imports:[
    TypeOrmModule.forFeature([Product]),
    CategoryModule,
    AuthModule,
    BitacoraModule,
  ],
  exports: [
    TypeOrmModule,
    ProductService,
  ]
})
export class ProductModule {}
