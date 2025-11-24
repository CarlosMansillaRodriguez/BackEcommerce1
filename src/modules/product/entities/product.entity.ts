import { ApiProperty } from "@nestjs/swagger";
import { Category } from "src/modules/category/entities/category.entity";
import { Order } from "src/modules/order/entities/order.entity";
import { OrderProduct } from "src/modules/order/entities/orderProduct.entity";
import { Column, DeleteDateColumn, Entity,ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Favorito } from '../../favorito/entities/favorito.entity';
import { Descuento } from "src/modules/descuento/entities/descuento.entity";

@Entity()
export class Product {

    @ApiProperty({
        description: 'Id del producto',
        example: 1
    })
    @PrimaryGeneratedColumn()
    id: number;


    @ApiProperty({
        description: 'Nombre del producto',
        example: 'audifonos'
    })
    @Column()
    name: string;


    @ApiProperty({
        description: 'Descipcion del producto',
        example: 'producto con muy buenas caracteristicas'
    })
    @Column({ type: 'text' })
    description: string;


    @ApiProperty({
        description: 'Precio del producto',
        example: 220.0
    })
    @Column({ type: 'decimal'})
    price: number;


    @ApiProperty({
        description: 'Stock del producto',
        example: 10
    })
    @Column({ default: 0 })
    stock?: number;


    @ApiProperty({
        description: 'Stock minimo del producto',
        example: 10
    })
    @Column({default:15})
    stock_minimo?:number;


    @ApiProperty({
        description: 'Url de img del producto',
        example: 'https://img/url'
    })
    @Column()
    urlImage:string;

    @DeleteDateColumn({type:'timestamptz'})
    deleteAt:Date;

    @ManyToOne(
        ()=>Category,
        (category)=>category.products,    
    )
    category:Category;

    @OneToMany(
        ()=>OrderProduct,
        (orderProduct)=>orderProduct.product
    )
    orderProducts:OrderProduct[]



// dentro de la clase Product:
@OneToMany(() => Favorito, (f) => f.producto)
favoritos: Favorito[];

    @ApiProperty({ type: [Descuento], description: 'Descuentos aplicados al producto' })
    @OneToMany(() => Descuento, (descuento) => descuento.producto)
    descuentos: Descuento[];

}
