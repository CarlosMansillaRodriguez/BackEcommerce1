import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';
import { HttpModule } from '@nestjs/axios';


@Module({
  controllers: [MailController],
  providers: [MailService],
  imports:[
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    })
  ],
  exports:[
    MailService
  ]
})
export class MailModule {}
