import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService {
  private firebaseApp: admin.app.App;

  constructor() {
    if (!admin.apps.length) {
      try {
        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          }),
        });
        console.log('✅ Firebase inicializado correctamente');
      } catch (error) {
        console.error('❌ Error al inicializar Firebase:', error);
      }
    }
  }

  // 🔔 Enviar notificación a un solo dispositivo
  async sendToDevice(fcmToken: string, title: string, body: string, data?: any) {
    try {
      if (!fcmToken || fcmToken.trim() === '') {
        throw new BadRequestException('⚠️ El token FCM no puede estar vacío o indefinido.');
      }

      const message: admin.messaging.Message = {
        notification: {
          title,
          body,
        },
        data: data || {},
        token: fcmToken,
        android: {
          priority: 'high',
          notification: {
            sound: 'default',
            channelId: 'high_importance_channel',
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      };

      console.log('📨 Enviando notificación a token:', fcmToken);
      console.log('🧾 Payload:', message);

      const response = await admin.messaging().send(message);
      console.log('✅ Notificación enviada correctamente:', response);

      return { success: true, messageId: response };
    } catch (error) {
      console.error('❌ Error enviando notificación a dispositivo:', error);

      // FirebaseError: "Exactly one of topic, token or condition is required"
      if (error.code === 'messaging/invalid-payload') {
        throw new BadRequestException(
          '❌ Error: el payload de Firebase no es válido. Verifica que el token FCM sea correcto.',
        );
      }

      throw new InternalServerErrorException(
        '⚠️ Error interno al intentar enviar la notificación. Revisa el log del servidor.',
      );
    }
  }

  // 📤 Enviar notificación a múltiples dispositivos
  async sendToMultipleDevices(fcmTokens: string[], title: string, body: string, data?: any) {
    try {
      if (!fcmTokens || fcmTokens.length === 0) {
        throw new BadRequestException('⚠️ Debes enviar al menos un token FCM válido.');
      }

      const message: admin.messaging.MulticastMessage = {
        notification: { title, body },
        data: data || {},
        tokens: fcmTokens,
      };

      const response = await admin.messaging().sendEachForMulticast(message);
      console.log(`✅ ${response.successCount} notificaciones enviadas exitosamente`);
      return response;
    } catch (error) {
      console.error('❌ Error enviando notificaciones múltiples:', error);
      throw new InternalServerErrorException('Error interno al enviar notificaciones múltiples.');
    }
  }

  // 📣 Enviar notificación a un tema (topic)
  async sendToTopic(topic: string, title: string, body: string, data?: any) {
    try {
      if (!topic) {
        throw new BadRequestException('⚠️ Debes especificar un nombre de tema (topic).');
      }

      const message: admin.messaging.Message = {
        notification: { title, body },
        data: data || {},
        topic,
      };

      const response = await admin.messaging().send(message);
      console.log('✅ Notificación enviada al tema:', topic);
      return response;
    } catch (error) {
      console.error('❌ Error enviando al tema:', error);
      throw new InternalServerErrorException('Error interno al enviar notificación a un tema.');
    }
  }
}
