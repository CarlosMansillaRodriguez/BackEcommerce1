import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Role } from 'src/modules/role/entities/role.entity';
import { Bitacora } from 'src/modules/bitacora/entities/bitacora.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Order } from 'src/modules/order/entities/order.entity';
import { Favorito } from '../../favorito/entities/favorito.entity';
import { Driver } from 'src/modules/driver/entities/driver.entity';

@Entity()
export class Usuario {
  @ApiProperty({
    description: 'Id del usuario',
    example: 1,
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'Nombre del usuario',
    example: 'Oliverio Sanito',
  })
  @Column('text')
  nombre: string;

  @ApiProperty({
    description: 'Correo del usuario',
    example: 'tu correo xd',
    uniqueItems: true,
  })
  @Column('text', {
    unique: true,
  })
  email: string;

  @ApiProperty({
    description: 'Contraseña del usuario',
    example: '134678.py',
  })
  @Column('text')
  password: string;

  @ApiProperty({
    description: 'Estado del usuario para el soft delete',
    example: true,
  })
  @Column({ default: true })
  isActive?: boolean;

  @ApiProperty({
    description: 'direccion del usuario',
    example: 'calle charcas',
  })
  @Column({ nullable: true })
  address?: string;

  @ApiProperty({
    description: 'Ci del usuario',
    example: '13467545',
  })
  @Column({ nullable: true })
  ci?: string;

  @ApiProperty({
    description: 'numero del usuario',
    example: '77047688',
  })
  @Column({ nullable: true })
  phone?: string;

  @ApiProperty({
    description: 'img prefil del usuario',
    example: 'https://img/',
  })
  @Column({ nullable: true })
  imgUrl?: string;

  @Column({ type: 'varchar', length: 7, nullable: true })
  resetPasswordCode?: string;

  @Column({ type: 'timestamptz', nullable: true })
  resetPasswordExpires?: Date;
  
  @Column({ name: 'fcm_token', type: 'varchar', length: 255, nullable: true })
  fcmToken: string;
  
  @ApiProperty({
    description: 'Rol del usuario',
    example: () => Role,
  })
  @ManyToOne(() => Role, (role) => role.usuarios, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  role: Role;

  @OneToMany(() => Bitacora, (bitacora) => bitacora.usuario)
  logs: Bitacora[];

  @OneToMany(() => Order, (order) => order.usuario)
  orders: Order[];

  // dentro de la clase Usuario:
  @OneToMany(() => Favorito, (f) => f.usuario)
  favoritos: Favorito[];

  @OneToOne(() => Driver, (driver) => driver.user)
  driver: Driver;
  
}
