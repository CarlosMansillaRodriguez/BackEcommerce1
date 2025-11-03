import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Role } from './entities/role.entity';
import { Permiso } from './entities/permiso.entity';
import { RoleController } from './role.controller';
import { RoleService } from './role.service';

@Module({
  controllers: [RoleController],
  providers: [RoleService],
  imports:[TypeOrmModule.forFeature([Role,Permiso])],
  exports:[
    TypeOrmModule,
    RoleService
  ]
})
export class RoleModule {}
