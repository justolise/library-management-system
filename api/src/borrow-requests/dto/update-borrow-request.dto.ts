import { BorrowStatus } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  @IsDateString()
  @IsOptional()
  returnDate?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  ratePerDay?: number;
}
