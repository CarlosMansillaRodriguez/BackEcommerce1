import { Controller, Get, Param, Query } from '@nestjs/common';
import { RecomendacionesService } from './recomendaciones.service';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Auth } from '../auth/decorator/auth.decorator';
import { GetUser } from '../auth/decorator/get-user.decorator';

@Controller('recomendaciones')
export class RecomendacionesController {
  constructor(private readonly mlService: RecomendacionesService) {}

 
  @Get('item/:productoId')
  async itemBased(
    @Param('productoId') productoId: number,
    @Query('cantidad') cantidad = 5,
  ) {
    return await this.mlService.getItemBased(productoId, cantidad);
  }

 //funcion 2
  @Get('usuario')
  @Auth()
  async userBased(
    @GetUser() user:Usuario,
    @Query('cantidad') cantidad = 5,
  ) {
    return await this.mlService.getUserBased(user, cantidad);
  }

  @Get('hibrido/:productoId')
  @Auth()
  async hybrid(
    @GetUser() user: Usuario,
    @Param('productoId') productoId: number,
    @Query('cantidad') cantidad = 5,
    @Query('alpha') alpha = 0.5,
  ) {
    return await this.mlService.getHybrid(user.id, productoId, cantidad, alpha);
  }


  //funcion 1
  @Get('reentrenar')
  @Auth()
  async retrain() {
    return await this.mlService.retrainModel();
  }
}
