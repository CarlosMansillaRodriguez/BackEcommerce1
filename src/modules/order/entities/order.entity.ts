import { OrderStatus } from 'src/common/enums/order-status.enums';
import { Product } from 'src/modules/product/entities/product.entity';
import { Usuario } from 'src/modules/usuario/entities/usuario.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { OrderProduct } from './orderProduct.entity';
import { Driver } from 'src/modules/driver/entities/driver.entity';

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'float', nullable: true })
  total: number;

  @Column({ type: 'enum', enum: OrderStatus })
  status: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  // 👤 Usuario que hizo la compra
  @ManyToOne(() => Usuario, (usuario) => usuario.orders)
  usuario: Usuario;

  // 🧾 Relación con los productos de la orden
  @OneToMany(() => OrderProduct, (orderProduct) => orderProduct.order)
  orderProducts: OrderProduct[];

  // 🚗 Driver asignado a la orden (nuevo)
  @ManyToOne(() => Driver, (driver) => driver.orders, { nullable: true })
  @JoinColumn({ name: 'driver_id' })
  driver: Driver;

  // ...
  @Column({ type: 'varchar', length: 255, nullable: true })
  address?: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude?: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude?: number;
}
