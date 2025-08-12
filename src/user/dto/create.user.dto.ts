import { IsString, IsEnum, MinLength } from 'class-validator';
import { UserType } from '../user.entity';

export class CreateUserDto {
  @IsString()
  @MinLength(3)
  readonly username: string;

  @IsString()
  @MinLength(6)
  readonly password: string;

  @IsEnum(UserType)
  readonly type: UserType;
}
