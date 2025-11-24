import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Role } from "./role.entity";
import { Permiso } from "./permiso.entity";

@Entity('rol_permiso')
export class RolPermiso{
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(
        ()=>Role,
        (role)=>role.rolPermiso,
    )
    @JoinColumn({name:'rolId'})
    role:Role;

    @ManyToOne(
        ()=>Permiso,
        (permiso)=>permiso.rolPermiso,
    )
    @JoinColumn({name:'permisoId'})
    permiso:Permiso;

    @Column({default:false})
    status:boolean
}