import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';

import { Usuario } from '../usuario/entities/usuario.entity';
import { CreateUserDto, LoginUserDto, ResetPasswordDto } from './dto';
import { CreateBitacoraDto } from '../bitacora/dto/create-bitacora.dto';
import { JwtPayload } from './interfaces';
import { MailService } from '../mail/mail.service';
import { BitacoraService } from '../bitacora/bitacora.service';

import * as bcrypt from 'bcrypt';
import { LogAccions } from 'src/common/enums/accions.enums';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly userRepository: Repository<Usuario>,
    private readonly mailService: MailService,
    private readonly logService: BitacoraService,
    private readonly jwtService: JwtService,
  ) {}

  // 🔐 LOGIN
  async login(loginUserDto: LoginUserDto, ip: string) {
    const { email, password } = loginUserDto;
    const userDB = await this.findUserByEmail(email);

    const isPasswordValid = await bcrypt.compare(password, userDB.password);
    if (!userDB || !isPasswordValid)
      throw new UnauthorizedException('Credentials are not valid');

    // no incluir el password en la respuesta
    const { password: _, role, ...user } = userDB;

    // grabar en la bitacora
    const log: CreateBitacoraDto = {
      ip,
      accion: LogAccions.INICIO_SESION,
      userId: +user.id,
    };
    await this.logService.create(log);
    return {
      user: {
        ...user,
        rolId: role.id,
        rolNombre: role.nombre,
      },
      token: this.getJwtToken({ id: user.id, roleId: role.id }),
    };
  }

  // 🔒 LOGOUT
  async logout(user: Usuario, ip: string) {
    const log: CreateBitacoraDto = {
      ip,
      accion: LogAccions.CIERRE_SESION,
      userId: +user.id,
    };
    await this.logService.create(log);
  }

  // 🧾 REGISTRO
  async create(createUserDto: CreateUserDto) {
    try {
      const { password, roleId, ...userData } = createUserDto;

      const user = this.userRepository.create({
        password: bcrypt.hashSync(password, 10),
        ...userData,
        role: { id: roleId },
      });

      await this.userRepository.save(user);

      const { password: _, ...userDB } = user;

      return {
        ...userDB,
        token: this.getJwtToken({ id: user.id, roleId: user.role.id }),
      };
    } catch (error) {
      this.handleDBError(error);
    }
  }

  // 🔑 OLVIDÓ CONTRASEÑA
  async forgotPassword(email: string) {
    const user = await this.findUserByEmail(email);
    // Generar codigo de 6 dígitos
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Guardar en la DB (expiración 15 min)
    user.resetPasswordCode = code;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await this.userRepository.save(user);

    await this.mailService.sendResetPasswordCode(user.email, user.nombre, code);
    return { message: 'Se envió un código de recuperación a tu correo' };
  }

  // 🔄 RESTABLECER CONTRASEÑA
  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { email, password, code } = resetPasswordDto;
    const user = await this.findUserByEmail(email);

    if (!user.resetPasswordCode || user.resetPasswordCode !== code) {
      throw new BadRequestException('Code invalid');
    }

    if (!user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
      throw new BadRequestException('Code expired');
    }
    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordCode = null;
    user.resetPasswordExpires = null;
    await this.userRepository.save(user);

    return;
  }

  // 🔑 GENERAR TOKEN JWT
  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }

  // 🔍 BUSCAR USUARIO POR EMAIL
  async findUserByEmail(email: string) {
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['role'],
    });
    if (!user) {
      throw new UnauthorizedException('Credentials are not valid');
    }
    if (!user.isActive) {
      throw new BadRequestException('user is inactive');
    }
    return user;
  }

  // ⚙️ MANEJAR ERRORES DB
  private handleDBError(error: any) {
    if (error.code === '23505') {
      throw new BadRequestException(error.detail);
    }
    throw new InternalServerErrorException('Please check server logs');
  }

  // 🔥 GUARDAR TOKEN FCM
  async saveFcmToken(userId: number, fcmToken: string) {
    await this.userRepository.update(userId, { fcmToken });
    console.log(`✅ Token FCM guardado para usuario ${userId}`);
  }

  // 🗑️ ELIMINAR TOKEN FCM
  async deleteFcmToken(userId: number) {
    await this.userRepository.update(userId, { fcmToken: null });
    console.log(`✅ Token FCM eliminado para usuario ${userId}`);
  }
}
