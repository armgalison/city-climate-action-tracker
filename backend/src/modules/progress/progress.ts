import { ApiProperty } from '@nestjs/swagger';
import {
  type Sector,
  SECTORS,
  type Status,
  STATUSES,
} from '../climate-actions/climate-action.types.js';

export class SectorReduction {
  @ApiProperty({ enum: SECTORS })
  sector: Sector;

  @ApiProperty({ example: 45_000 })
  annualReduction: number;
}

export class StatusReduction {
  @ApiProperty({ enum: STATUSES })
  status: Status;

  @ApiProperty({ example: 65_000 })
  annualReduction: number;
}

export class ProjectedYear {
  @ApiProperty({ example: 2027 })
  year: number;

  @ApiProperty({ example: 372_000 })
  emissions: number;
}

/** All amounts are tons of CO2 per year. The terms are defined in CONTEXT.md. */
export class Progress {
  @ApiProperty({ example: 500_000 })
  baselineEmissions: number;

  @ApiProperty({ example: 2035 })
  targetYear: number;

  @ApiProperty({ example: 2026 })
  currentYear: number;

  @ApiProperty({
    description: 'The reductions of every action, effective or not.',
    example: 128_000,
  })
  totalReduction: number;

  @ApiProperty({
    type: [SectorReduction],
    description: 'Every sector, also those without actions.',
  })
  bySector: SectorReduction[];

  @ApiProperty({
    type: [StatusReduction],
    description: 'Every status, also those without actions.',
  })
  byStatus: StatusReduction[];

  @ApiProperty({
    type: [ProjectedYear],
    description:
      'Baseline minus the reductions of the actions effective by each year, from the current year to the target year.',
  })
  projection: ProjectedYear[];

  @ApiProperty({
    description: 'The projected emissions that remain in the target year.',
    example: 372_000,
  })
  gap: number;

  @ApiProperty({
    description: 'True only when the gap is zero.',
    example: false,
  })
  onTrack: boolean;
}
