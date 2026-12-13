import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, IsString, Length, Max, Min } from 'class-validator';
import { MAX_TONS, MAX_YEAR, MIN_YEAR } from '../../../shared/limits.js';
import { Trim } from '../../../shared/trim.decorator.js';
import {
  type Sector,
  SECTORS,
  type Status,
  STATUSES,
} from '../climate-action.types.js';

/** The whole editable state of a climate action, for both create and update. */
export class SaveClimateActionDto {
  @ApiProperty({
    minLength: 1,
    maxLength: 200,
    example: 'Bus fleet electrification',
  })
  @Trim()
  @IsString()
  @Length(1, 200)
  title: string;

  @ApiProperty({ enum: SECTORS, example: 'transport' })
  @IsIn(SECTORS)
  sector: Sector;

  @ApiProperty({
    type: 'integer',
    minimum: 1,
    maximum: MAX_TONS,
    description: 'Tons of CO₂ per year.',
    example: 45_000,
  })
  @IsInt()
  @Min(1)
  @Max(MAX_TONS)
  annualReduction: number;

  @ApiProperty({ enum: STATUSES, example: 'in_progress' })
  @IsIn(STATUSES)
  status: Status;

  @ApiProperty({
    type: 'integer',
    minimum: MIN_YEAR,
    maximum: MAX_YEAR,
    description:
      'The reduction counts from this year. A completed action cannot start in the future.',
    example: 2025,
  })
  @IsInt()
  @Min(MIN_YEAR)
  @Max(MAX_YEAR)
  startYear: number;
}
