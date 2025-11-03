import { ApiProperty } from "@nestjs/swagger";
import { Product } from "src/modules/product/entities/product.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity()
export class Category {

    @ApiProperty({
        description:'id de la categoria ',
        example:1
    })
    @PrimaryGeneratedColumn()
    id:number

    @ApiProperty({
        description: 'Nombre de la categoria',
        example: 'Audifonos'
    })
    @Column({type:'varchar',length:50,unique:true})
    name:string;


    @ApiProperty({
        description: 'descripcion de la categoria',
        example:'Audifonos de diferetes dispositivos'
    })
    @Column('text',{
        nullable:true
    })
    description?:string;

    @CreateDateColumn({
        type:'timestamptz',
    })
    createdAt:Date;


    @UpdateDateColumn({
        type:'timestamptz'
    })
    updateAt:Date;

    @DeleteDateColumn({ type: 'timestamptz',
        nullable: true })
    deletedAt?:Date

    @OneToMany(
        ()=>Product,
        (product)=>product.category
    )
    products:Product[]
}
