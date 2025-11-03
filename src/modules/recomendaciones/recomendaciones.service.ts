import { Injectable } from '@nestjs/common';
import {HttpService} from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';

import { Usuario } from '../usuario/entities/usuario.entity';
import { map } from 'rxjs';

@Injectable()
export class RecomendacionesService {
  private readonly ML_URL: string;
  constructor(
    private readonly httpService:HttpService,
    private readonly configService:ConfigService
  ) {
    this.ML_URL = this.configService.get<string>('ML_SERVICE_URL');
  }
  
  async getItemBased(productoId: number, cantidad = 2) {
    const url = `${this.ML_URL}/recomendaciones/item/${productoId}?cantidad=${cantidad}`;
    return this.httpService.get(url).pipe(map(response => response.data));;
  }

  async getUserBased(user: Usuario, cantidad = 1) {
    const url = `${this.ML_URL}/recomendaciones/usuario/${user.id}?cantidad=${cantidad}`;
    return this.httpService.get(url).pipe(map(response => response.data));;
  }

  async getHybrid(usuarioId: number, productoId: number, cantidad = 5, alpha = 0.5) {
    const url = `${this.ML_URL}/recomendaciones/hibrido/${usuarioId}/${productoId}?cantidad=${cantidad}&alpha=${alpha}`;
    return this.httpService.get(url).pipe(map(response => response.data));;
  }

  async retrainModel() {
    const url = `${this.ML_URL}/recomendaciones/reentrenar`;
    return this.httpService.get(url).pipe(map(response => response.data));
  }

}
