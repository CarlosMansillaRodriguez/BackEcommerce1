import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { UpdateRoleDto } from './dto/update-role.dto';
import { CreateRoleDto } from './dto/create-role.dto';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository:Repository<Role>
  ){}

  /*Crea un nuevo rol */
  async create(createRoleDto: CreateRoleDto) {
    try{
      console.log(createRoleDto.nombre)
      const role = this.roleRepository.create(createRoleDto);
      return await this.roleRepository.save(role);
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
      relations:['permisos']
    })
    if(!role)
      throw new NotFoundException(`role with id ${id} not found`)
    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto) {
    await this.findOne(id)
    const role=await this.roleRepository.preload({
      id,
      ...updateRoleDto
    })

    return this.roleRepository.save(role);
  }

  async remove(id: number) {
    const role =await this.roleRepository.findOne({
      where:{id},
      relations:['usuarios']
    })
    
    if(role.usuarios.length>0)
      throw new UnauthorizedException('No se puede eliminar un rol con usuarios asignados');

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
  

  private handleDBError(error:any) {
    if(error.code==='23505'){
      throw new BadRequestException(error.detail)
    }
    throw new InternalServerErrorException('Please Check server logs')
  }
}
