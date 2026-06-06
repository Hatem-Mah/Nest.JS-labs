import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

// 9
export class UpdateUserDto extends PartialType(CreateUserDto) {}
