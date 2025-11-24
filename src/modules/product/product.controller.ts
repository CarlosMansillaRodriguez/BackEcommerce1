import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

import { Product } from './entities/product.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductService } from './product.service';
import { Auth } from '../auth/decorator/auth.decorator';
import { ValidPermission } from '../auth/interfaces';
import { GetIp } from '../auth/decorator/get-ip.decorator';
import { GetUser } from '../auth/decorator/get-user.decorator';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @ApiResponse({status:201, description:'Producto registrado',type:Product})
  @Auth(ValidPermission.CREAR_PRODUCTO)
  create(
    @Body() createProductDto: CreateProductDto,
    @GetUser() user:Usuario,
    @GetIp() ip:string
  ) {
    return this.productService.create(createProductDto,user,ip);
  }

  @Get()
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(+id);
  }

  @Patch(':id')
  @Auth(ValidPermission.EDITAR_PRODUCTO)
  update(
    @Param('id') id: string, @Body() updateProductDto: UpdateProductDto,
    @GetUser() user:Usuario,
    @GetIp() ip:string
  ) {
    return this.productService.update(+id, updateProductDto, user,ip);
  }

  @Delete(':id')
  @Auth(ValidPermission.ELIMINAR_PRODUCTO)
  remove(
    @Param('id') id: string,
    @GetUser() user:Usuario,
    @GetIp() ip:string
  ) {
    return this.productService.remove(+id,user,ip);
  }
}
