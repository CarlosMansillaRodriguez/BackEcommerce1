import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Purchase } from './entities/purchase.entity';
import { PurchaseDetail } from './entities/purchase-detail.entity';
import { Provider } from '../provider/entities/provider.entity';
import { Product } from '../product/entities/product.entity';
import { CreatePurchaseDto } from './dto/create-purchase.dto';


@Injectable()
export class PurchaseService {
  constructor(
    @InjectRepository(Purchase)
    private readonly compraRepo: Repository<Purchase>,
    @InjectRepository(PurchaseDetail)
    private readonly detalleRepo: Repository<PurchaseDetail>,
    @InjectRepository(Provider)
    private readonly proveedorRepo: Repository<Provider>,
    @InjectRepository(Product)
    private readonly productoRepo: Repository<Product>,
  ) {}

  async create(dto: CreatePurchaseDto) {
    const proveedor = await this.proveedorRepo.findOneBy({ id: dto.proveedorId });
    if (!proveedor) throw new NotFoundException('Proveedor no encontrado');

    let total = 0;
    const detalles: PurchaseDetail[] = [];

    for (const d of dto.detalles) {
      const producto = await this.productoRepo.findOneBy({ id: d.productoId });
      if (!producto) throw new NotFoundException(`Producto ${d.productoId} no encontrado`);

      // Calcular subtotal
      const subtotal = d.cantidad * d.precioUnitario;
      total += subtotal;

      // Crear detalle
      const detalle = this.detalleRepo.create({
        producto,
        cantidad: d.cantidad,
        precioUnitario: d.precioUnitario,
        subtotal,
      });
      detalles.push(detalle);

      // 🔹 Actualizar stock del producto
      producto.stock = (producto.stock || 0) + d.cantidad;
      await this.productoRepo.save(producto);
    }

    // Crear la compra con los detalles
    const compra = this.compraRepo.create({
      proveedor,
      observacion: dto.observacion,
      total,
      detalles,
    });

    return this.compraRepo.save(compra);
  }

  findAll() {
    return this.compraRepo.find({
      relations: ['proveedor', 'detalles', 'detalles.producto'],
    });
  }

  findOne(id: number) {
    return this.compraRepo.findOne({
      where: { id },
      relations: ['proveedor', 'detalles', 'detalles.producto'],
    });
  }

  async remove(id: number) {
    await this.compraRepo.delete(id);
    return { message: 'Compra eliminada' };
  }
}
