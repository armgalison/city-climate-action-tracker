import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, Length } from 'class-validator';
import { Trim } from '../../../shared/trim.decorator.js';

export class SearchPlacesDto {
  @ApiProperty({
    minLength: 2,
    maxLength: 120,
    description: 'The name of the city.',
    example: 'Greenville',
  })
  @Trim()
  @IsString()
  @Length(2, 120)
  q: string;

  @ApiProperty({
    required: false,
    enum: ['en', 'pt-BR'],
    default: 'en',
    description: 'The language of the names.',
  })
  @IsOptional()
  @IsIn(['en', 'pt-BR'])
  language: string = 'en';
}
