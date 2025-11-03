import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository:Repository<Category>
  ){}


  async create(createCategoryDto: CreateCategoryDto) {
    try {
      const category= this.categoryRepository.create(createCategoryDto)
      await this.categoryRepository.save(category);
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

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id);
    const category=await this.categoryRepository.preload({id,...updateCategoryDto})
    await this.categoryRepository.save(category);
    return category;
  }

  async remove(id: number) {
    const category = await this.findOne(id);
    await this.categoryRepository.softDelete(id)
  }

  private handleDBError(error:any){
    if(error.code==='23505'){
      throw new BadRequestException(error.detail)
    }
    throw new InternalServerErrorException('Please Check server logs')
  }
}
