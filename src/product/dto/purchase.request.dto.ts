import { IsString, IsNumber, Min, MinLength } from 'class-validator';

export class PurchaseRequestDto {
  // @IsString()
  // @MinLength(3)
  // username: string;

  // @IsString()
  // @MinLength(6)
  // password: string;

  @IsNumber()
  @Min(1)
  productId: number;

  @IsNumber()
  @Min(1)
  quantity: number;
}
