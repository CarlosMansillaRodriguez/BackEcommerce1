import { Controller, Get, Query } from '@nestjs/common';
import { BitacoraService } from './bitacora.service';




@Controller('bitacora')
export class BitacoraController {
  constructor(private readonly bitacoraService: BitacoraService) {}

  @Get()
  findAll(@Query ('password') password:string) {
    return this.bitacoraService.findAll(password);
  } 
}
