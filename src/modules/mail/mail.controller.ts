import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { MailService } from './mail.service';
import { CreateMailDto } from './dto/create-mail.dto';

@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Post()
  async bienvenida(@Body() body: CreateMailDto) {
  const { to, username, verificationLink } = body;
    //console.log(to,username,verif)
    return this.mailService.bienvenida(to,username,verificationLink)
  }

}
