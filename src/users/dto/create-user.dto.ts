import { IsNotEmpty } from 'class-validator';

export class CreateUserDto {
  // 7
  @IsNotEmpty( {message : "name is not empty"} )
  firstName: string;
  @IsNotEmpty()
  lastName: string;
  @IsNotEmpty()
  age: number;
  @IsNotEmpty()
  password: string;
  @IsNotEmpty()
  email: string;
  courses?: number[];
}
