import { IsString, IsNumber, Min, MinLength } from 'class-validator';
import { CreateProductDto } from './create.product.dto';

export class CreateRequestDto extends CreateProductDto {
  @IsString()
  @MinLength(3)
  username: string;

  @IsString()
  @MinLength(6)
  password: string;
}
