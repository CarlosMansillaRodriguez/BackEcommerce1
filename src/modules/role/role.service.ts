import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { RolPermiso } from './entities/permiso_rol.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { UpdateRoleDto } from './dto/update-role.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRolePermissionsDto } from './dto/update-permiso.dto';
import { CreateBitacoraDto } from '../bitacora/dto/create-bitacora.dto';
import { LogAccions } from 'src/common/enums/accions.enums';
import { BitacoraService } from '../bitacora/bitacora.service';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository:Repository<Role>,
    @InjectRepository(RolPermiso)
    private readonly rolPermisoRepository:Repository<RolPermiso>,
    private readonly logService:BitacoraService,
  ){}

  /*Crea un nuevo rol */
  async create(createRoleDto: CreateRoleDto, user: Usuario, ip: string) {
    try{
      console.log(createRoleDto.nombre)
      const role = this.roleRepository.create(createRoleDto);
      await this.roleRepository.save(role);
      const log:CreateBitacoraDto = {
        ip,
        accion:LogAccions.CREACION_ROL,
        userId:+ user.id
      }
      await this.logService.create(log);
      return role;
    } catch (error) {
      this.handleDBError(error)
    }
  }


  async findAll() {
    return this.roleRepository.find()
  }

  async findOne(id: number) {
    const role=await this.roleRepository.findOne({
      where:{id},
      relations:['rolPermiso.permiso']
    })
    if(!role)
      throw new NotFoundException(`role with id ${id} not found`)

    const rpData = {
      id: role.id,
      nombre: role.nombre,
      permisos : role.rolPermiso.map(rp => ({
        id: rp.permiso.id,
        nombre: rp.permiso.nombre,
        status: rp.status
      }))
    }
    return rpData;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto, user:Usuario, ip: string) {
    await this.findOne(id)
    const role=await this.roleRepository.preload({
      id,
      ...updateRoleDto
    })
    const log:CreateBitacoraDto = {
      ip,
      accion:LogAccions.EDITO_ROL,
      userId:+ user.id
    }
    await this.logService.create(log);
    return this.roleRepository.save(role);
  }

  async remove(id: number, user :Usuario, ip:string) {
    const role =await this.roleRepository.findOne({
      where:{id},
      relations:['usuarios']
    })
    
    if(role.usuarios.length>0)
      throw new UnauthorizedException('No se puede eliminar un rol con usuarios asignados');
    const log:CreateBitacoraDto = {
      ip,
      accion:LogAccions.ELIMINO_ROL,
      userId:+ user.id
    }
    await this.logService.create(log);
    return this.roleRepository.softRemove(role)
  }

  // Restore soft deleted role
  async restore(id: number) {
    const role = await this.roleRepository.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!role) throw new NotFoundException('Role not found');
    return await this.roleRepository.restore(id);
  }
  

  async actualizarPermisosxRole(updateRolePermDto:UpdateRolePermissionsDto) {
    
    const {id, permisos}=updateRolePermDto;
    
    for(const permiso of permisos){
      const rp= await this.rolPermisoRepository.findOne({
        where:{
          role:{id},
          permiso:{id:permiso.id}
        }
      })
      rp.status=permiso.status;
      await this.rolPermisoRepository.save(rp);  
    }
    return await  this.findOne(id)

  }

  private handleDBError(error:any) {
    if(error.code==='23505'){
      throw new BadRequestException(error.detail)
    }
    throw new InternalServerErrorException('Please Check server logs')
  }
}
