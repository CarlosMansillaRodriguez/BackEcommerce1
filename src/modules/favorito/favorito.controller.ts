import { 
  Controller, 
  Post, 
  Get, 
  Delete, 
  Param, 
  ParseIntPipe, 
  UseGuards 
} from '@nestjs/common';
import { FavoritoService } from './favorito.service';
import { AuthGuard } from '@nestjs/passport'; //  usa tu estrategia JWT
import { GetUser } from '../auth/decorator/get-user.decorator'; // decorador que ya tienes
import { Usuario } from '../usuario/entities/usuario.entity'; // tu entidad usuario

@Controller('favoritos')
@UseGuards(AuthGuard('jwt')) //  protege todas las rutas con token JWT
export class FavoritoController {
  constructor(private readonly favoritoService: FavoritoService) {}

  //  POST /favoritos/:productoId → agrega producto a favoritos
  @Post(':productoId')
  add(
    @GetUser() user: Usuario, // el usuario viene del token
    @Param('productoId', ParseIntPipe) productoId: number,
  ) {
    return this.favoritoService.add(user.id, productoId);
  }

  //  GET /favoritos → lista favoritos del usuario autenticado
  @Get()
  list(@GetUser() user: Usuario) {
    return this.favoritoService.listByUsuario(user.id);
  }

  //  DELETE /favoritos/:productoId → elimina un favorito
  @Delete(':productoId')
  remove(
    @GetUser() user: Usuario,
    @Param('productoId', ParseIntPipe) productoId: number,
  ) {
    return this.favoritoService.remove(user.id, productoId);
  }
}
