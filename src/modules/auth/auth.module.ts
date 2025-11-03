import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsuarioModule } from '../usuario/usuario.module';
import { JwtStrategy } from './strategies/jwt-strategy';


import { RoleModule } from '../role/role.module';
import { BitacoraModule } from '../bitacora/bitacora.module';
import { MailModule } from '../mail/mail.module';

@Module({
  controllers: [AuthController],
  providers: [AuthService,JwtStrategy],
  imports:[

    PassportModule.register({defaultStrategy:'jwt'}),
    JwtModule.registerAsync({
      imports:[ConfigModule],
      inject:[ConfigService],
      useFactory:(jwtConfigService:ConfigService) => {
        const jwt=jwtConfigService.get('jwt');
        return{
          ...jwt
        }
      }
    }),
    UsuarioModule,
    RoleModule,
    BitacoraModule,
    MailModule
  ],
  exports:[JwtStrategy,PassportModule,JwtModule]
})
export class AuthModule {
  constructor(
    private readonly jwtSEr:ConfigService
  ){
    console.log(jwtSEr.get('JWT_SECRET'))
  }
}
