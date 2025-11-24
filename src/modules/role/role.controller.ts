import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';

import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RoleService } from './role.service';
import { ApiResponse } from '@nestjs/swagger';
import { Role } from './entities/role.entity';
import { UpdateRolePermissionsDto } from './dto/update-permiso.dto';
import { Auth } from '../auth/decorator/auth.decorator';
import { ValidPermission } from '../auth/interfaces';
import { GetUser } from '../auth/decorator/get-user.decorator';
import { GetIp } from '../auth/decorator/get-ip.decorator';
import { Usuario } from '../usuario/entities/usuario.entity';

@Controller('role')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @ApiResponse({status:201, description:'Rol Creado exitosamente', type:Role})
  @Auth(ValidPermission.CREAR_ROL)
  create(
    @Body() createRoleDto: CreateRoleDto,
    @GetUser() user: Usuario,
    @GetIp() ip: string
  ) {
    return this.roleService.create(createRoleDto,user,ip);
  }

  @Get()
  findAll() {
    return this.roleService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roleService.findOne(+id);
  }
  
  @Patch('permisosUpdate')
  updatePermisos(
    @Body() updateRolePermDto: UpdateRolePermissionsDto,
  ) {
    return this.roleService.actualizarPermisosxRole(updateRolePermDto);
  }

  @Patch(':id')
  @Auth(ValidPermission.EDITAR_ROL)
  update(
    @Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto,
    @GetUser() user: Usuario,
    @GetIp() ip: string
  ) {
    return this.roleService.update(+id, updateRoleDto,user ,ip);
  }



  @Delete(':id')
  @Auth(ValidPermission.ELIMINAR_ROL)
  remove(
    @Param('id') id: string,
    @GetUser() user: Usuario,
    @GetIp() ip: string
  ) {
    return this.roleService.remove(+id, user, ip);
  }

  @Patch('restore/:id')
  restore(@Param('id') id: number) {
    return this.roleService.restore(id);
  }

  
}
