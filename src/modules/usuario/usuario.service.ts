import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { RoleService } from '../role/role.service';

@Injectable()
export class UsuarioService {

  constructor(
    @InjectRepository(Usuario)
    private readonly userRepository:Repository<Usuario>,

    private readonly roleService:RoleService
  ){}


  async findAll() {
    return await this.userRepository.find({
      where:{isActive:true},
      relations: ['role'],
      select:{ id: true ,nombre: true ,isActive:true,ci:true,phone:true,address:true,imgUrl:true,email: true  ,role:{
        id: true,
        nombre:true
      }}
    })
  }

  async findOne(id: number) {
    const user=await this.userRepository.findOne({
      where:{id},
      relations: ['role'],
      select:{ id: true ,nombre: true ,isActive:true,ci:true,phone:true,address:true,imgUrl:true,email: true ,role:{
        id: true,
        nombre:true
      }}
    })
    if(!user) throw new NotFoundException('User not found')
 
    return user;
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    const {roleId,...userData} = updateUsuarioDto;
    const role=await this.roleService.findOne(roleId);
    const user = await this.userRepository.preload({id,...userData,role});
    await this.userRepository.save(user)
    return user;
  }

  async remove(id: number) {
    const user=await this.findOne(id);
    user.isActive=false;
    await this.userRepository.save(user)
  }
}
