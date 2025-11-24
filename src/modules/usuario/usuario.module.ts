import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Usuario } from './entities/usuario.entity';
import { UsuarioController } from './usuario.controller';
import { UsuarioService } from './usuario.service';

import { RoleModule } from '../role/role.module';

@Module({
  controllers: [UsuarioController],
  providers: [UsuarioService],
  imports:[
    TypeOrmModule.forFeature([Usuario]),
    forwardRef(() => RoleModule)
  ],

  exports:[
    TypeOrmModule,
    UsuarioService
  ] ,
})
export class UsuarioModule {}
