import { Injectable, HttpException } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class MapsService {
  private readonly GOOGLE_MAPS_URL = 'https://maps.googleapis.com/maps/api/directions/json';
  private readonly API_KEY = process.env.GOOGLE_MAPS_API_KEY;

  async getRoute(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number,
  ) {
    try {
      const response = await axios.get(this.GOOGLE_MAPS_URL, {
        params: {
          origin: `${originLat},${originLng}`,
          destination: `${destLat},${destLng}`,
          key: this.API_KEY,
        },
      });

      const data = response.data;

      if (data.status !== 'OK') {
        throw new HttpException(`Google Maps error: ${data.status}`, 400);
      }

      const route = data.routes[0];
      const distance = route.legs[0].distance.text;
      const duration = route.legs[0].duration.text;
      const polyline = route.overview_polyline.points; // 👈 para dibujar la línea en el mapa

      return {
        distance,
        duration,
        polyline,
      };
    } catch (error) {
      throw new HttpException(`Error getting route: ${error.message}`, 500);
    }
  }
}
