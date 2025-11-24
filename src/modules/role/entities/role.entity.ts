import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { Usuario } from "src/modules/usuario/entities/usuario.entity";
import { RolPermiso } from "./permiso_rol.entity";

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

    @OneToMany(
        ()=>RolPermiso,
        (rolPermiso) =>rolPermiso.role,
    )
    rolPermiso:RolPermiso[]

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



