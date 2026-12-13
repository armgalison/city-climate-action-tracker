import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';
import { MAX_TONS, MAX_YEAR, MIN_YEAR } from '../../../shared/limits.js';
import { Trim } from '../../../shared/trim.decorator.js';

/** The whole editable state of a city, for both create and update. */
export class SaveCityDto {
  @ApiProperty({ minLength: 1, maxLength: 120, example: 'Springfield' })
  @Trim()
  @IsString()
  @Length(1, 120)
  name: string;

  @ApiProperty({
    type: 'integer',
    minimum: 1,
    maximum: MAX_TONS,
    description: 'Tons of CO₂ per year.',
    example: 750_000,
  })
  @IsInt()
  @Min(1)
  @Max(MAX_TONS)
  baselineEmissions: number;

  @ApiProperty({
    type: 'integer',
    minimum: MIN_YEAR,
    maximum: MAX_YEAR,
    description: 'It must be later than the current year.',
    example: 2040,
  })
  @IsInt()
  @Min(MIN_YEAR)
  @Max(MAX_YEAR)
  targetYear: number;

  @ApiProperty({
    required: false,
    format: 'byte',
    description:
      'A PNG of at most 2 MB in base64. Without it, the city keeps the map it has.',
  })
  @IsOptional()
  @IsString()
  mapImage?: string;
}
