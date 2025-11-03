import { SetMetadata } from '@nestjs/common';
import { ValidPermission } from '../interfaces';

export const META_PERMISSIONS='permissions'

export const PermissionProtected = (...arg: ValidPermission[]) =>{ 
    return SetMetadata(META_PERMISSIONS, arg);
};
