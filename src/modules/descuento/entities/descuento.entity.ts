import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../../product/entities/product.entity';

@Entity()
export class Descuento {
    @ApiProperty({ example: 1, description: 'ID único del descuento' })
    @PrimaryGeneratedColumn()
    id: number;

    @ApiProperty({ example: 25.5, description: 'Porcentaje de descuento (0-100)' })
    @Column('decimal', { precision: 5, scale: 2 })
    porcentaje: number;

    @ApiProperty({ example: 100.00, description: 'Precio original del producto' })
    @Column('decimal', { precision: 10, scale: 2 })
    precio: number;

    @ApiProperty({ example: 74.50, description: 'Precio final con descuento aplicado' })
    @Column('decimal', { precision: 10, scale: 2 })
    precioFinal: number;

    @ApiProperty({ example: '2025-11-01T00:00:00.000Z', description: 'Fecha de inicio del descuento' })
    @Column('timestamptz')
    fechaInicio: Date;

    @ApiProperty({ example: '2025-11-30T23:59:59.000Z', description: 'Fecha de fin del descuento' })
    @Column('timestamptz')
    fechaFin: Date;

    @ApiProperty({ example: true, description: 'Estado del descuento (activo/inactivo)' })
    @Column({ default: true })
    estado: boolean;

    // Relación con Producto
    @ApiProperty({ type: () => Product, description: 'Producto al que se aplica el descuento' })
    @ManyToOne(() => Product, (producto) => producto.descuentos, { 
        onDelete: 'CASCADE' 
    })
    @JoinColumn({ name: 'productoId' })
    producto: Product;

    @ApiProperty({ example: 1, description: 'ID del producto' })
    @Column()
    productoId: number;

    // ✅Timestamps automáticos
    @ApiProperty({ description: 'Fecha de creación del descuento' })
    @CreateDateColumn({
        type: 'timestamptz',
        default: () => 'CURRENT_TIMESTAMP'
    })
    createdAt: Date;

    @ApiProperty({ description: 'Fecha de última actualización' })
    @UpdateDateColumn({
        type: 'timestamptz',
        default: () => 'CURRENT_TIMESTAMP'
    })
    updatedAt: Date;

    @ApiProperty({ description: 'Fecha de eliminación (soft delete)', nullable: true })
    @DeleteDateColumn({
        type: 'timestamptz',
        nullable: true
    })
    deletedAt?: Date;
}
