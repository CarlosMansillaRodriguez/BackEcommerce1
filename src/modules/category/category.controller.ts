import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryService } from './category.service';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Category } from './entities/category.entity';
import { Auth } from '../auth/decorator/auth.decorator';
import { ValidPermission } from '../auth/interfaces';
import { GetUser } from '../auth/decorator/get-user.decorator';
import { GetIp } from '../auth/decorator/get-ip.decorator';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @ApiResponse({status:201, description:'Categoria creada exitosamente', type: Category})
  @ApiResponse({status:400, description:'Bad Request'})
  @Auth(ValidPermission.CREAR_CATEGORIA)
  create(
    @Body() createCategoryDto: CreateCategoryDto,
    @GetUser() user:Usuario,
    @GetIp() ip:string,
  ) {
    return this.categoryService.create(createCategoryDto,user,ip);
  }

  @Get()
  findAll() {
    return this.categoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoryService.findOne(+id);
  }

  @Patch(':id')
  @Auth(ValidPermission.EDITAR_CATEGORIA)
  update(
    @Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto,
    @GetUser() user:Usuario,
    @GetIp() ip:string,
  ) {
    return this.categoryService.update(+id, updateCategoryDto,user,ip);
  }

  @Delete(':id')
  @Auth(ValidPermission.ELIMINAR_CATEGORIA)
  remove(
    @Param('id') id: string,
    @GetUser() user:Usuario,
    @GetIp() ip:string,
  ) {
    return this.categoryService.remove(+id,user,ip);
  }
}
