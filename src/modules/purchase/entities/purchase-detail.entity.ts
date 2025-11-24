// detalle-compra.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Product } from '../../product/entities/product.entity';
import { Purchase } from './purchase.entity';
@Entity()
export class PurchaseDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Purchase, (compra) => compra.detalles)
  compra: Purchase;

  @ManyToOne(() => Product, { eager: true })
  producto: Product;

  @Column({ type: 'int' })
  cantidad: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precioUnitario: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;
}
