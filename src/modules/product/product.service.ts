import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CategoryService } from '../category/category.service';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository:Repository<Product>,
    
    private readonly categoryService:CategoryService
  ){}


  async create(createProductDto: CreateProductDto) {
    const {categoryId,...productData}=createProductDto;
    
    try {
      const category= await this.categoryService.findOne(categoryId)
      const product =this.productRepository.create({
        ...productData,
        category
      })
      await this.productRepository.save(product);
      return product
      
    } catch (error) {
      this.handleDBError(error)
    }

  }

  async findAll() {
    return await this.productRepository.find({
      relations:['category']
    });
  }

  async findOne(id: number) {
    const product =await this.productRepository.findOne({
      where:{id},
      relations:['category']

    });
    if(!product)
      throw new NotFoundException(`product with id ${id} not found`)
    return product;

  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    const {categoryId, ...productData} = updateProductDto;
    const category = await this.categoryService.findOne(categoryId)

    const product=await this.productRepository.preload({id,...productData,category})
    if(!product)
      throw new NotFoundException(`product with id ${id} not found`)
    
    await this.productRepository.save(product)
    return product;
  }

  async remove(id: number) {
    await this.findOne(id)
    await this.productRepository.softDelete(id)
  }



  async decrementStock(productId:number,quantity:number){
    const product = await this.productRepository.findOneBy({id:productId})
    product.stock-=quantity;
    await this.productRepository.save(product);
    return product
  }


  private handleDBError(error:any) {
    if(error.code==='23505'){
      throw new BadRequestException(error.detail)
    }
    throw new InternalServerErrorException('Please Check Server logs')
  }
}
