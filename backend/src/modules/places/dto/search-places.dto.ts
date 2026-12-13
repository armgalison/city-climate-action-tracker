import { IsIn, IsOptional, IsString, Length } from 'class-validator';
import { Trim } from '../../../shared/trim.decorator.js';

export class SearchPlacesDto {
  @Trim()
  @IsString()
  @Length(2, 120)
  q: string;

  /** The language of the names. */
  @IsOptional()
  @IsIn(['en', 'pt-BR'])
  language: string = 'en';
}
