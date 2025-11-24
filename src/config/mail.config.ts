import { registerAs } from '@nestjs/config';

export const mailConfig= registerAs('mail', () => ({
  host: process.env.EMAIL_HOST,
  user: process.env.EMAIL_USER,
  pass: process.env.EMAIL_PASS,
  fromMail:process.env.EMAIL_FROM,
  apiKeyBrevo: process.env.EMAIL_APIKEY_BREVO,

}));
