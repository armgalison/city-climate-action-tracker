export const SECTORS = [
  'transport',
  'energy',
  'buildings',
  'waste',
  'land_use',
] as const;
export type Sector = (typeof SECTORS)[number];

export const STATUSES = ['planned', 'in_progress', 'completed'] as const;
export type Status = (typeof STATUSES)[number];

export type ClimateActionInput = {
  title: string;
  sector: Sector;
  /** Tons of CO2 per year. */
  annualReduction: number;
  status: Status;
  startYear: number;
};

export type ClimateAction = ClimateActionInput & { id: string };

/** Extracted from free text. Null marks a field that the text does not state. */
export type ActionDraft = {
  [K in keyof ClimateActionInput]: ClimateActionInput[K] | null;
};
