import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { InjectRepository } from "@nestjs/typeorm";
import { UnauthorizedException } from "@nestjs/common";

import { Usuario } from "src/modules/usuario/entities/usuario.entity";
import { JwtPayload } from "../interfaces";

import { DataSource, Repository } from "typeorm";
import { ExtractJwt, Strategy } from "passport-jwt";


export class JwtStrategy extends PassportStrategy(Strategy){
    constructor(
        @InjectRepository(Usuario)
        private readonly userRepository:Repository<Usuario>,
        configService:ConfigService,
         private readonly dataSource: DataSource,

    ){
        super({
            secretOrKey:configService.get('JWT_SECRET'),
            jwtFromRequest:ExtractJwt.fromAuthHeaderAsBearerToken()
        })
    }
    async validate(payload:JwtPayload): Promise<Usuario> {
        const {id,roleId}=payload;

        const user=await this.userRepository.findOne({
            where:{id},
            relations:['role','role.rolPermiso','role.rolPermiso.permiso']
        })
        //console.log( JSON.stringify(user, null, 2))
        if(!user)
            throw new UnauthorizedException('Token no valid')

        if(!user.isActive)
            throw new UnauthorizedException('user is inactive ,talk with an admin')

        if(user.role.id!=roleId)
            throw new UnauthorizedException('user does not have a role assigned')

        return user ;
    }
}