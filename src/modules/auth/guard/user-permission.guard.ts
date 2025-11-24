import { BadRequestException, CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { Usuario } from 'src/modules/usuario/entities/usuario.entity';

@Injectable()
export class UserPermissionGuard implements CanActivate {
  constructor(
     private readonly reflector:Reflector
  ){
   
  }
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const validPermissions:string[]=this.reflector.get('permissions',context.getHandler())
    const req=context.switchToHttp().getRequest();
    const user=req.user as Usuario
    //console.log(user)
    const  permisos=user.role.rolPermiso;
    console.log(permisos)
    const permisosPlane=permisos.filter((permiso)=>permiso.status==true).map((permiso)=>permiso.permiso.nombre)
 
    console.log(permisosPlane,validPermissions)
    if(!validPermissions || validPermissions.length==0)
      return true;
    
    if(!user){
      throw new BadRequestException('User not found')
    }
    const hasPermission = validPermissions.every(p => permisosPlane.includes(p));
    if(!hasPermission){
      throw new BadRequestException('User no have permissions')
    }      

    return true;
  }
}
