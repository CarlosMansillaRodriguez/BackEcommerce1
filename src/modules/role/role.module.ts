import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Role } from './entities/role.entity';
import { Permiso } from './entities/permiso.entity';
import { RolPermiso } from './entities/permiso_rol.entity';
import { RoleController } from './role.controller';
import { RoleService } from './role.service';
import { AuthModule } from '../auth/auth.module';
import { BitacoraModule } from '../bitacora/bitacora.module';

@Module({
  controllers: [RoleController],
  providers: [RoleService],
  imports:[
    TypeOrmModule.forFeature([Role,Permiso,RolPermiso]),
    forwardRef(() => AuthModule),
    BitacoraModule,
  ],
  exports:[
    TypeOrmModule,
    RoleService
  ]
})
export class RoleModule {}
