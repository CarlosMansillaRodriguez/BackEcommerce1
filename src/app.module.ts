import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { CommonModule } from './common/common.module';
import { ModulesModule } from './modules/modules.module';

import {databaseConfig,jwtConfig,mailConfig} from 'src/config'
import { join } from 'path';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal:true,
      load:[databaseConfig,jwtConfig,mailConfig]
    }),
    TypeOrmModule.forRootAsync({
      inject:[ConfigService],
      useFactory:(config:ConfigService)=>({
        ...config.get('database'),
        autoLoadEntities:true
      })
    }),
    ServeStaticModule.forRoot({
      rootPath:join(__dirname,'..','public')
    }),
    ScheduleModule.forRoot(),
    CommonModule,
    ModulesModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
