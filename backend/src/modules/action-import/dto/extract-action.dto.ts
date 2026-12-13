import { IsString, Length } from 'class-validator';
import { Trim } from '../../../shared/trim.decorator.js';

export class ExtractActionDto {
  @Trim()
  @IsString()
  @Length(1, 10_000)
  text: string;
}
