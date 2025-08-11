import { IsString, IsNumber, Min, MinLength } from 'class-validator';

export class ChargeRequestDto {
  // @IsString()
  // @MinLength(3)
  // username: string;

  // @IsString()
  // @MinLength(6)
  // password: string;

  @IsNumber()
  @Min(1)
  amount: number;
}
