import { Check, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('city')
@Check('city_baseline_emissions_positive', '"baseline_emissions" > 0')
export class City {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Identifies the city in addresses. It stays the same when the city is renamed. */
  @Column({ unique: true })
  slug: string;

  @Column({ length: 120 })
  name: string;

  /** Tons of CO2 per year. */
  @Column({ name: 'baseline_emissions', type: 'integer' })
  baselineEmissions: number;

  @Column({ name: 'target_year', type: 'smallint' })
  targetYear: number;
}
