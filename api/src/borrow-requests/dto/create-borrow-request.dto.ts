import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';

export class CreateBorrowRequestDto {
  @IsInt()
  @Min(1)
  @IsOptional()
  bookId?: number;

  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @IsOptional()
  bookIds?: number[];

  @IsDateString()
  @IsOptional()
  dueDate?: string;
}
