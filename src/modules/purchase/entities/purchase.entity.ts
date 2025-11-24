// compra.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { Provider } from 'src/modules/provider/entities/provider.entity';
import { PurchaseDetail } from './purchase-detail.entity';
@Entity()
export class Purchase {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Provider, (proveedor) => proveedor.compras, { eager: true })
  proveedor: Provider;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total: number;

  @CreateDateColumn()
  fecha: Date;

  @Column({ nullable: true })
  observacion: string;

  @OneToMany(() => PurchaseDetail, (detalle) => detalle.compra, { cascade: true })
  detalles: PurchaseDetail[];
}
