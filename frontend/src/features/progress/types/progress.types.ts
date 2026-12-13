import type { Sector, Status } from '@/features/climate-actions';

/** Amounts are tons of CO2 per year. */
export type Progress = {
  baselineEmissions: number;
  targetYear: number;
  currentYear: number;
  totalReduction: number;
  bySector: { sector: Sector; annualReduction: number }[];
  byStatus: { status: Status; annualReduction: number }[];
  projection: { year: number; emissions: number }[];
  gap: number;
  onTrack: boolean;
};
