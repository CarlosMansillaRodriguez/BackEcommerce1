import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { AuthService } from './auth.service';
import { CreateUserDto,LoginUserDto, ResetPasswordDto } from './dto';
import { UserPermissionGuard } from './guard/user-permission.guard';
import { Usuario } from '../usuario/entities/usuario.entity';
import { GetUser } from './decorator/get-user.decorator';
import { GetIp } from './decorator/get-ip.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')  
  login(
    @Body() loginUserDto: LoginUserDto,
    @GetIp() ip:string,
  ) {
    return this.authService.login(loginUserDto,ip);
  }


  @Post('logout')  
  @UseGuards(AuthGuard())
  logout(
    @GetUser() user:Usuario,
    @GetIp() ip:string,
  ){
    return this.authService.logout(user,ip)
  }



  @Post('register')
  create(@Body() createUserDto:CreateUserDto) {
    return this.authService.create(createUserDto);
  }

  @Post('forgotpassword')
  forgotPassword(@Body('email') email:string) {
    return this.authService.forgotPassword(email);
  }

  @Post('resetPassword')
  resetPassword(@Body() resetPasswordDto:ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }

  

  @UseGuards(AuthGuard() ,UserPermissionGuard)
  @Post('prueba1')
  prueba(){
    return {
      ok:'diuuu'
    }
  }

}
