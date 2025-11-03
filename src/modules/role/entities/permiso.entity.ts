import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from "typeorm";
import { Role } from "./role.entity";

@Entity()
export class Permiso{
    @PrimaryGeneratedColumn()
    id:number;

    @Column('text')
    nombre:string
    


    @ManyToMany(
        ()=>Role,
        (role)=>role.permisos
    )
    role:Role[]
}