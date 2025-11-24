import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import * as nodemailer from'nodemailer'
import * as React from 'react';

import { render } from '@react-email/render';
import { WelcomeEmail } from './templates/welcome-email';
import { ResetPasswordEmail } from './templates/reset-password-email';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class MailService {
  //private readonly transporter;
  private readonly brevoApiUrl:string
  constructor(
    private readonly configService:ConfigService,
    private readonly httpService: HttpService
  ){
    // const mailConfig=this.configService.get('mail');
    // this.transporter=nodemailer.createTransport({
    //   host:mailConfig.host,
    //   port:mailConfig.port,
    //   secure:mailConfig.secure,
    //   auth:{
    //     user: mailConfig.user,
    //     pass:mailConfig.pass
    //   }
    // })
    this.brevoApiUrl = configService.get('URL_BREVO') }

  async bienvenida(to: string, username: string, verificationLink: string){
    try {
      const html:string = await render(React.createElement(WelcomeEmail, { username, verificationLink }));

      return this.sendMail({
        from:this.configService.get('mail.fromMail'),
        to,
        subject: '¡Bienvenido a Mi App!',
        html,
        text: `Hola ${username}, verifica tu cuenta aquí: ${verificationLink}`,
      });
      
    } catch (error) {
      console.log(error)
    }
  }

  

  async sendResetPasswordCode(to: string, username: string, code: string) {
    try {
      // Renderizamos el HTML usando @react-email/render
      const html: string = await render(React.createElement(ResetPasswordEmail, { name: username, code }));

      // Texto plano opcional para clientes que no soportan HTML
      const text = `Hola ${username}, usa este código para restablecer tu contraseña: ${code}`;

      // Llamamos a tu método general de enviar email
      return this.sendMail({
        from:this.configService.get('mail.fromMail') ,
        to,
        subject: 'Restablece tu contraseña',
        html,
        text,
      });
    } catch (error) {
      console.log('Error enviando correo de reset password', error);
    }
  }


  private async sendMail(options: { from:string, to: string; subject: string; html?: string; text?: string }) {
    // return this.transporter.sendMail({
    //   from: `"Mi App" <${this.configService.get('mail').user}>`,
    //   ...options,
    // });}
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          this.brevoApiUrl,
          {
            sender: {
              name: 'Mi Ecommerce',
              email: options.from,
            },
            to: [{ email: options.to }],
            subject: options.subject,
            htmlContent: options.html,
            textContent: options.text || options.html?.replace(/<[^>]*>/g, ''),
          },
          {
            headers: {
              'api-key': this.configService.get('EMAIL_APIKEY_BREVO'),
              'Content-Type': 'application/json',
            },
          }
        )
      );

      console.log(' Email enviado correctamente con Brevo API');
      return response.data;
    } catch (error) {
      console.error(' Error enviando email:', error.response?.data || error.message);
      throw new Error(`Error enviando email: ${error.message}`);
    }
  }
}
