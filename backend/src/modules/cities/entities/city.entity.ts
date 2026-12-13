import { ApiProperty } from '@nestjs/swagger';
import { Check, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('city')
@Check('city_baseline_emissions_positive', '"baseline_emissions" > 0')
export class City {
  @ApiProperty({ format: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Identifies the city in addresses. It stays the same when the city is renamed. */
  @ApiProperty({
    description: 'Identifies the city in addresses. It never changes.',
    example: 'greenville',
  })
  @Column({ unique: true })
  slug: string;

  @ApiProperty({ example: 'Greenville' })
  @Column({ length: 120 })
  name: string;

  /** Tons of CO2 per year. */
  @ApiProperty({ description: 'Tons of CO₂ per year.', example: 500_000 })
  @Column({ name: 'baseline_emissions', type: 'integer' })
  baselineEmissions: number;

  @ApiProperty({ example: 2035 })
  @Column({ name: 'target_year', type: 'smallint' })
  targetYear: number;

  /** Changes with the map image. Null when the city has none. */
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Changes with the map image. Null when the city has no map.',
    example: '3f9a1c0b7d2e',
  })
  @Column({ name: 'map_version', type: 'varchar', length: 12, nullable: true })
  mapVersion: string | null;
}
