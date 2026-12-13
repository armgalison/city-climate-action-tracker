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
