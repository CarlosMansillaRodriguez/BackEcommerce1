import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';
import { ConfigModule } from '@nestjs/config';
import { mailConfig } from 'src/config';


@Module({
  controllers: [MailController],
  providers: [MailService],
  imports:[
    ConfigModule.forFeature(mailConfig),
  ],
  exports:[
    MailService
  ]
})
export class MailModule {}
