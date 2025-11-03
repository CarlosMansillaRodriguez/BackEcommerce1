import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from 'src/modules/auth/dto';


export class UpdateUsuarioDto extends PartialType(CreateUserDto) {}
