import { Controller, Post, Body } from '@nestjs/common';
import { FirebaseService } from './firebase.service';

@Controller('firebase')
export class FirebaseController {
  constructor(private readonly firebaseService: FirebaseService) {}

  // 🔔 Endpoint para probar envío directo desde Postman
  @Post('test')
  async sendTestNotification(
    @Body('token') token: string,
    @Body('title') title: string,
    @Body('body') body: string,
  ) {
    const response = await this.firebaseService.sendToDevice(
      token,
      title,
      body,
    );
    return { success: true, response };
  }

  @Post('test-notification')
  async sendTest(@Body() body: { token: string; title: string; body: string }) {
    const { token, title, body: msgBody } = body;
    return this.firebaseService.sendToDevice(token, title, msgBody);
  }
}
