import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Order } from "./order.entity";
import { Product } from "src/modules/product/entities/product.entity";

@Entity({name:'order_product'})
export class OrderProduct {
    @PrimaryGeneratedColumn()
    id:number;

    @Column()
    quantity:number;



    @Column({type:'float'})
    subtotal:number

    @ManyToOne(
        ()=>Order,
        (order)=>order.orderProducts,
        {nullable:false, onDelete:'CASCADE'}
    )
    @JoinColumn({name:'orderId'})
    order:Order;

    @ManyToOne(
        ()=>Product,
        (product)=>product.orderProducts,
        {nullable: false }     
    )
    @JoinColumn({name:'productId'})
    product:Product;

}