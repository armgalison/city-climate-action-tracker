export type CityInput = {
  name: string;
  /** Tons of CO2 per year. */
  baselineEmissions: number;
  targetYear: number;
};

export type City = CityInput & { id: string; slug: string };
