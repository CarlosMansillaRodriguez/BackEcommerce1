import { Column, Entity, ManyToMany, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Role } from "./role.entity";
import { RolPermiso } from "./permiso_rol.entity";

@Entity()
export class Permiso{
    @PrimaryGeneratedColumn()
    id:number;

    @Column('text')
    nombre:string
    
    @OneToMany(
        ()=>RolPermiso,
        (rolPermiso)=>rolPermiso.permiso
    )
    rolPermiso:RolPermiso[]
}