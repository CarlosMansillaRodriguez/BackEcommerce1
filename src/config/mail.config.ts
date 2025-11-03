import { registerAs } from '@nestjs/config';

export const mailConfig= registerAs('mail', () => ({
  fromMail:process.env.EMAIL_FROM,
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  user: process.env.EMAIL_USER,
  pass: process.env.EMAIL_PASS,
  secure: process.env.EMAIL_SECURE === 'true',
}));
