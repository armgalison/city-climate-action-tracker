import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';
import { Trim } from '../../../shared/trim.decorator.js';

export class ExtractActionDto {
  @ApiProperty({
    minLength: 1,
    maxLength: 10_000,
    example:
      'The council approved the conversion of all street lighting to LED by 2027, which will avoid 9,500 tons of CO2 per year.',
  })
  @Trim()
  @IsString()
  @Length(1, 10_000)
  text: string;
}
