import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Purchase } from 'src/modules/purchase/entities/purchase.entity';
import { OneToMany } from 'typeorm';


@Entity()
export class Provider {
  @ApiProperty({
    description: 'id del proveedor',
    example: 1,
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'correo del proveedor',
    example: 'proveedor@gmail.com',
  })
  @Column({ type: 'varchar', length: 50 })
  email: string;

  @ApiProperty({
    description: 'nombre de la empresa proveedora',
    example: 'KUNNUP',
  })
  @Column('text')
  name: string;

  @ApiProperty({
    description: 'numero telefonico del proveedor',
    example: '14487844',
  })
  @Column({ type: 'varchar', length: 10 })
  telephone: string;

  @ApiProperty({
    description: 'ubicacion de la empresa proveedora',
    example: 'Calle Charcas - China',
  })
  @Column('text')
  direccion: string;

  @DeleteDateColumn({ type: 'timestamptz' })
  deleteAt: Date;

  @OneToMany(() => Purchase, (compra) => compra.proveedor)
  compras: Purchase[];
}
