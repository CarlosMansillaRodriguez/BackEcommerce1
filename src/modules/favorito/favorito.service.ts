import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorito } from './entities/favorito.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Product } from '../product/entities/product.entity';

@Injectable()
export class FavoritoService {
  constructor(
    @InjectRepository(Favorito)
    private readonly favoritoRepository: Repository<Favorito>,

    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,

    @InjectRepository(Product)
    private readonly productoRepository: Repository<Product>,
  ) {}

  //  Agregar producto a favoritos
  async add(usuarioId: number, productoId: number) {
    const usuario = await this.usuarioRepository.findOne({ where: { id: usuarioId } });
    const producto = await this.productoRepository.findOne({ where: { id: productoId } });

    if (!usuario) throw new NotFoundException('Usuario no encontrado');
    if (!producto) throw new NotFoundException('Producto no encontrado');

    // verificar si ya está en favoritos
    const existe = await this.favoritoRepository.findOne({
      where: { usuario: { id: usuarioId }, producto: { id: productoId } },
    });

   if (existe) {
  // si ya existe, lo devolvemos con el producto completo
  return await this.favoritoRepository.findOne({
    where: { id: existe.id },
    relations: ['producto'],
    select: {
      id: true,
      producto: {
        id: true,
        name: true,
        price: true,
        urlImage: true,
      },
    },
  });
}


    const favorito = this.favoritoRepository.create({
      usuario,
      producto,
    });
    const nuevo = await this.favoritoRepository.save(favorito);

    //  Volvemos a cargar el favorito con datos del producto (nombre, precio, imagen)
    return await this.favoritoRepository.findOne({
      where: { id: nuevo.id },
      relations: ['producto'],
      select: {
        id: true,
        producto: {
          id: true,
          name: true,
          price: true,
          urlImage: true,
        },
      },
    });
  }

  //  Listar favoritos por usuario
  async listByUsuario(usuarioId: number) {
    return await this.favoritoRepository.find({
      where: { usuario: { id: usuarioId } },
      relations: ['producto'],
      select: {
        id: true,
        producto: {
          id: true,
          name: true,
          price: true,
          urlImage: true,
        },
      },
    });
  }

  //  Eliminar producto de favoritos
  async remove(usuarioId: number, productoId: number) {
    const favorito = await this.favoritoRepository.findOne({
      where: { usuario: { id: usuarioId }, producto: { id: productoId } },
    });

    if (!favorito) throw new NotFoundException('No se encontró el favorito');

    await this.favoritoRepository.remove(favorito);
    return { message: 'Producto eliminado de favoritos' };
  }
}
