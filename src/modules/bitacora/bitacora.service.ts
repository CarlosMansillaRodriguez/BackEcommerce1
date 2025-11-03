import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

import { Repository } from 'typeorm';
import { Bitacora } from './entities/bitacora.entity';
import { CreateBitacoraDto } from './dto/create-bitacora.dto';


@Injectable()
export class BitacoraService {

  private readonly logPassword:string;
  constructor(
    @InjectRepository(Bitacora)
    private readonly bitacoraRepository:Repository<Bitacora>,
    private readonly configService:ConfigService
  ){
    this.logPassword=this.configService.get('LOG_PASSWORD');
  }
  
  async create(createBitacoraDto: CreateBitacoraDto) {
    
    const {userId,...logData} = createBitacoraDto;
    const log =this.bitacoraRepository.create({
      ...logData,
      usuario:{id:userId}
    });
    return this.bitacoraRepository.save(log);
    
  }




  async findAll(password:string) {
    if(password !== this.logPassword){
      throw new UnauthorizedException('Unauthorized access to logs,password incorrect');
    }

    const logs = await this.bitacoraRepository
    .createQueryBuilder('bitacora')
    .leftJoin('bitacora.usuario', 'usuario')
    .select([
      'bitacora.id',
      'bitacora.ip',
      'bitacora.accion',
      'bitacora.createdAt',
      'usuario.id',
      'usuario.nombre',
      'usuario.email',
    ])
    .getMany();
    const formatedLogs=logs.map(({createdAt,...rest}) => {
      const date = new Date(createdAt);
      return {
        ...rest,
        date: date.toISOString().split('T')[0], // YYYY-MM-DD
        hour: date.toTimeString().split(' ')[0], // HH:MM:SS
      };
  });
    return formatedLogs;
  }

 
}
