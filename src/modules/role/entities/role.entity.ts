import { AfterInsert, BeforeInsert, BeforeUpdate, Column, CreateDateColumn, DeleteDateColumn, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Permiso } from "./permiso.entity";
import { Usuario } from "src/modules/usuario/entities/usuario.entity";
import { ApiProperty } from "@nestjs/swagger";

@Entity()
export class Role {

    @ApiProperty({
        description: 'id del rol',
        example: 1
    })
    @PrimaryGeneratedColumn()
    id:number;



    @ApiProperty({
        description: 'nombre del rol',
        example: 'CLIENTE'
    })
    @Column({type:'varchar',length:15,unique:true})
    nombre:string;

    @OneToMany(
        ()=>Usuario,
        (usuario)=>usuario.role,
        
    )
    usuarios:Usuario[]

    @ManyToMany(
        ()=>Permiso,
        (permiso)=>permiso.role
    )
    @JoinTable({
        name:'rol_permiso'
    })
    permisos:Permiso[];

    @CreateDateColumn({
        type:'timestamptz',
        default: ()=>'CURRENT_TIMESTAMP'
    })
    createdAt:Date;


    @UpdateDateColumn({
        type:'timestamptz',
        default: ()=>'CURRENT_TIMESTAMP'
    })
    updateAt:Date;


    @DeleteDateColumn({ type: 'timestamptz',
        nullable: true })
    deletedAt?:Date




    
    
}



