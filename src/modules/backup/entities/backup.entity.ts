import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";
import { BackupType } from "src/common/enums/backup-type.enum";


@Entity()
export class Backup {
    @PrimaryGeneratedColumn()
    id:number;

    @Column({unique:true})
    name:string;

    @Column({unique:true})
    filePath:string;

    @Column()
    size:string;

    @Column({type:'enum',enum:BackupType,default:BackupType.AUTOMATICO})
    backupType:BackupType;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;

}
