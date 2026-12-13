import { ApiProperty } from '@nestjs/swagger';
import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { City } from '../../cities/entities/city.entity.js';
import {
  type Sector,
  SECTORS,
  type Status,
  STATUSES,
} from '../climate-action.types.js';

@Entity('climate_action')
@Check('climate_action_annual_reduction_positive', '"annual_reduction" > 0')
export class ClimateAction {
  @ApiProperty({ format: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ format: 'uuid' })
  @Index()
  @Column({ name: 'city_id', type: 'uuid' })
  cityId: string;

  @ManyToOne(() => City, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'city_id' })
  city?: City;

  @ApiProperty({ example: 'Bus fleet electrification' })
  @Column({ length: 200 })
  title: string;

  @ApiProperty({ enum: SECTORS })
  @Column({ type: 'enum', enum: SECTORS, enumName: 'sector' })
  sector: Sector;

  /** Tons of CO2 per year. */
  @ApiProperty({ description: 'Tons of CO₂ per year.', example: 45_000 })
  @Column({ name: 'annual_reduction', type: 'integer' })
  annualReduction: number;

  @ApiProperty({ enum: STATUSES })
  @Column({ type: 'enum', enum: STATUSES, enumName: 'action_status' })
  status: Status;

  @ApiProperty({ example: 2025 })
  @Column({ name: 'start_year', type: 'smallint' })
  startYear: number;
}
