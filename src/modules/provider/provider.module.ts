import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Provider } from './entities/provider.entity';
import { ProviderController } from './provider.controller';
import { ProviderService } from './provider.service';


@Module({
  controllers: [ProviderController],
  providers: [ProviderService],
  imports:[
    TypeOrmModule.forFeature([Provider])
  ]
})

export class ProviderModule {}
