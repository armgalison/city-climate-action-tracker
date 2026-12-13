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
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'city_id', type: 'uuid' })
  cityId: string;

  @ManyToOne(() => City, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'city_id' })
  city?: City;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'enum', enum: SECTORS, enumName: 'sector' })
  sector: Sector;

  /** Tons of CO2 per year. */
  @Column({ name: 'annual_reduction', type: 'integer' })
  annualReduction: number;

  @Column({ type: 'enum', enum: STATUSES, enumName: 'action_status' })
  status: Status;

  @Column({ name: 'start_year', type: 'smallint' })
  startYear: number;
}
