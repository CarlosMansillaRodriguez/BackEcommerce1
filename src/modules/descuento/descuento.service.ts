import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateDescuentoDto } from './dto/create-descuento.dto';
import { UpdateDescuentoDto } from './dto/update-descuento.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Descuento } from './entities/descuento.entity';
import { Repository } from 'typeorm';
import { ProductService } from '../product/product.service';

@Injectable()
export class DescuentoService {
  constructor(
    @InjectRepository(Descuento)
    private readonly descuentoRepository: Repository<Descuento>,
    private readonly productService: ProductService
  ) {}

  async create(createDescuentoDto: CreateDescuentoDto) {
    const { productoId, porcentaje, precio, fechaInicio, fechaFin, estado } = createDescuentoDto;

    // 1. Verificar que el producto existe
    const producto = await this.productService.findOne(productoId);

    // 2. Validar que la fecha de fin sea posterior a la fecha de inicio
    if (fechaFin <= fechaInicio) {
        throw new BadRequestException('La fecha de fin debe ser posterior a la fecha de inicio');
    }

    // 3. Verificar que no haya descuentos vigentes para el mismo producto
    const descuentoVigente = await this.descuentoRepository
        .createQueryBuilder('descuento')
        .where('descuento.productoId = :productoId', { productoId })
        .andWhere('descuento.estado = true')
        .andWhere(':fechaInicio BETWEEN descuento.fechaInicio AND descuento.fechaFin', { fechaInicio })
        .orWhere(':fechaFin BETWEEN descuento.fechaInicio AND descuento.fechaFin', { fechaFin })
        .orWhere('(descuento.fechaInicio >= :fechaInicio AND descuento.fechaFin <= :fechaFin)', { 
            fechaInicio, 
            fechaFin 
        })
        .getOne();

    if (descuentoVigente) {
        throw new BadRequestException('Ya existe un descuento vigente para este producto en las fechas seleccionadas');
    }

    // 4. Calcular el precio final
    const precioFinal = precio - (precio * porcentaje / 100);

    // 5. Crear el descuento
    const descuento = this.descuentoRepository.create({
        productoId,
        porcentaje,
        precio,
        precioFinal,
        fechaInicio,
        fechaFin,
        estado: estado ?? true
    });

    // 6. Guardar en la base de datos
    const savedDescuento = await this.descuentoRepository.save(descuento);

    // 7. Retornar con la relación del producto
    return await this.descuentoRepository.findOne({
        where: { id: savedDescuento.id },
        relations: ['producto']
    });
  }

  async findAll() {
    return await this.descuentoRepository.find({
      relations: ['producto'],
      order: {
        createdAt: 'DESC'
      }
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} descuento`;
  }

  update(id: number, updateDescuentoDto: UpdateDescuentoDto) {
    return `This action updates a #${id} descuento`;
  }

  remove(id: number) {
    return `This action removes a #${id} descuento`;
  }
}
