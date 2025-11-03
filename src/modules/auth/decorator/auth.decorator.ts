
import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { ValidPermission } from '../interfaces';
import { PermissionProtected } from './permission-protected.decorator';
import { UserPermissionGuard } from '../guard/user-permission.guard';

export function Auth(...permission: ValidPermission[]) {
  return applyDecorators(
    PermissionProtected(...permission),
    UseGuards(AuthGuard(),UserPermissionGuard ),
  );
}
