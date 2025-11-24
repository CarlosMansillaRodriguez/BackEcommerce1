import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Este guard usa la estrategia 'jwt' que definiste en tu módulo Auth
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
