import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';

@Entity('reporte')
export class Reporte {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  titulo: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @Column({ type: 'json', nullable: true })
  resultado: any;

  @CreateDateColumn()
  fecha_creacion: Date;

  // Usuario que generó el reporte
  @ManyToOne(() => Usuario, { eager: true, onDelete: 'SET NULL' })
  usuario: Usuario;
}