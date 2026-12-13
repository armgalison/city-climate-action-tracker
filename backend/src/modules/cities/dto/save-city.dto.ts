import { IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';
import { MAX_TONS, MAX_YEAR, MIN_YEAR } from '../../../shared/limits.js';
import { Trim } from '../../../shared/trim.decorator.js';

/** The whole editable state of a city, for both create and update. */
export class SaveCityDto {
  @Trim()
  @IsString()
  @Length(1, 120)
  name: string;

  @IsInt()
  @Min(1)
  @Max(MAX_TONS)
  baselineEmissions: number;

  @IsInt()
  @Min(MIN_YEAR)
  @Max(MAX_YEAR)
  targetYear: number;

  /** A PNG in base64. Without it, the city keeps the map it has. */
  @IsOptional()
  @IsString()
  mapImage?: string;
}
