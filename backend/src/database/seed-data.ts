import type {
  Sector,
  Status,
} from '../modules/climate-actions/climate-action.types.js';

type SeedAction = {
  title: string;
  sector: Sector;
  annualReduction: number;
  status: Status;
  startYear: number;
};

type SeedCity = {
  slug: string;
  name: string;
  baselineEmissions: number;
  targetYear: number;
  actions: SeedAction[];
};

/** The sample data of the exercise. It is off track. */
export const greenville: SeedCity = {
  slug: 'greenville',
  name: 'Greenville',
  baselineEmissions: 500_000,
  targetYear: 2035,
  actions: [
    {
      title: 'Expand bike lane network',
      sector: 'transport',
      annualReduction: 12_000,
      status: 'in_progress',
      startYear: 2024,
    },
    {
      title: 'Solar panel incentive program',
      sector: 'energy',
      annualReduction: 45_000,
      status: 'in_progress',
      startYear: 2023,
    },
    {
      title: 'Municipal building retrofits',
      sector: 'buildings',
      annualReduction: 18_000,
      status: 'planned',
      startYear: 2026,
    },
    {
      title: 'Organic waste composting program',
      sector: 'waste',
      annualReduction: 8_000,
      status: 'completed',
      startYear: 2022,
    },
    {
      title: 'Urban reforestation initiative',
      sector: 'land_use',
      annualReduction: 15_000,
      status: 'planned',
      startYear: 2025,
    },
    {
      title: 'EV fleet transition for public transit',
      sector: 'transport',
      annualReduction: 30_000,
      status: 'planned',
      startYear: 2026,
    },
  ],
};

/** Invented, to show a city that is on track. */
export const exampleville: SeedCity = {
  slug: 'exampleville',
  name: 'Exampleville (fictional)',
  baselineEmissions: 100_000,
  targetYear: 2040,
  actions: [
    {
      title: 'Wind and solar power purchase',
      sector: 'energy',
      annualReduction: 35_000,
      status: 'in_progress',
      startYear: 2024,
    },
    {
      title: 'Electric bus network',
      sector: 'transport',
      annualReduction: 30_000,
      status: 'in_progress',
      startYear: 2025,
    },
    {
      title: 'Landfill gas capture',
      sector: 'waste',
      annualReduction: 9_000,
      status: 'completed',
      startYear: 2023,
    },
    {
      title: 'Wetland restoration',
      sector: 'land_use',
      annualReduction: 8_000,
      status: 'planned',
      startYear: 2028,
    },
    {
      title: 'District heating with heat pumps',
      sector: 'buildings',
      annualReduction: 18_000,
      status: 'planned',
      startYear: 2030,
    },
  ],
};
