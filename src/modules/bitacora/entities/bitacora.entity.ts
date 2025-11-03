import { ApiProperty } from "@nestjs/swagger";
import { Usuario } from "src/modules/usuario/entities/usuario.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity()
export class Bitacora {

    @ApiProperty({
        description:'id de bitacora',
        example: 1
    })
    @PrimaryGeneratedColumn()
    id:number;


    @ApiProperty({
        description:'ip del usuario',
        example:'192.168.1.1'
    })
    @Column({type:'varchar',length:30})
    ip:string;
    
    @ApiProperty({
        description:'accion del usuario',
        example:'INICIO SESION'
    })
    @Column('text')
    accion:string;

    
    @CreateDateColumn({type:'timestamptz',})
    createdAt:Date;
    
    @UpdateDateColumn({type:'timestamptz'})
    updateAt:Date;
    
    @DeleteDateColumn({ type: 'timestamptz',
        nullable: true })
    deletedAt?:Date
        

    @ApiProperty({
        description:'usuario que realizo la accion',
        type:()=>Usuario
    })  
    @ManyToOne(
        ()=>Usuario,
        (usuario)=>usuario.logs
    )
    usuario:Usuario
}
    