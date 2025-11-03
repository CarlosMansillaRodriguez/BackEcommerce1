
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Usuario } from 'src/modules/usuario/entities/usuario.entity';
import { Order } from 'src/modules/order/entities/order.entity';

@Entity('drivers')
export class Driver {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  license: string;

  @Column()
  phone: string;

  @Column()
  vehicle: string;

  @Column({ default: true })
  active: boolean;

  // ✅ Relación correcta: un driver pertenece a un usuario (chofer)
  @OneToOne(() => Usuario, (user) => user.driver, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: Usuario;

  // ✅ Relación: un driver puede tener varios pedidos (órdenes de entrega)
  @OneToMany(() => Order, (orden) => orden.driver)
  orders: Order[];


  // 📍 Ubicación actual del chofer
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude?: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude?: number;




}
