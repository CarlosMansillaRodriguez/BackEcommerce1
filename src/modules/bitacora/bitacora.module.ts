import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Bitacora } from './entities/bitacora.entity';
import { BitacoraController } from './bitacora.controller';
import { BitacoraService } from './bitacora.service';

@Module({
  controllers: [BitacoraController],
  providers: [BitacoraService],
  imports:[
    TypeOrmModule.forFeature([Bitacora]),
  ],
  exports:[
    TypeOrmModule,
    BitacoraService
  ],
})
export class BitacoraModule {}
