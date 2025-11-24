import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateBitacoraDto } from '../bitacora/dto/create-bitacora.dto';
import { BitacoraService } from '../bitacora/bitacora.service';

import { LogAccions } from 'src/common/enums/accions.enums';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository:Repository<Category>,
    private readonly logService:BitacoraService,
  ){}


  async create(createCategoryDto: CreateCategoryDto,user:Usuario,ip:string) {
    try {
      const category= this.categoryRepository.create(createCategoryDto)
      await this.categoryRepository.save(category);
      const log:CreateBitacoraDto = {
        ip,
        accion:LogAccions.CREACION_CATEGORIA,
        userId:+ user.id
      }
      await this.logService.create(log);
      return category;
      
    } catch (error) {
      this.handleDBError(error)
    }
  }

 async findAll() {
    return await this.categoryRepository.find();
  }

  async findOne(id: number) {
    const category= await this.categoryRepository.findOneBy({id})
    if(!category){
      throw new BadRequestException('Category not found')
    }
    return category ;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto,user:Usuario,ip:string) {
    await this.findOne(id);
    const category=await this.categoryRepository.preload({id,...updateCategoryDto})
    await this.categoryRepository.save(category);
    const log:CreateBitacoraDto = {
      ip,
      accion:LogAccions.EDITO_CATEGORIA,
      userId:+ user.id
    }
    await this.logService.create(log);
    return category;
  }

  async remove(id: number, user: Usuario, ip: string) {
    const category = await this.findOne(id);
    const log:CreateBitacoraDto = {
      ip,
      accion:LogAccions.ELIMINO_CATEGORIA,
      userId:+ user.id
    }
    await this.logService.create(log);
    await this.categoryRepository.softDelete(id)
  }

  private handleDBError(error:any){
    if(error.code==='23505'){
      throw new BadRequestException(error.detail)
    }
    throw new InternalServerErrorException('Please Check server logs')
  }
}
