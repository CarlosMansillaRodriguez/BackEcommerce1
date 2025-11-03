import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Favorito } from './entities/favorito.entity';
import { FavoritoService } from './favorito.service';
import { FavoritoController } from './favorito.controller';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Product } from '../product/entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Favorito, Usuario, Product])],
  controllers: [FavoritoController],
  providers: [FavoritoService],
  exports: [TypeOrmModule, FavoritoService],
})
export class FavoritoModule {}
