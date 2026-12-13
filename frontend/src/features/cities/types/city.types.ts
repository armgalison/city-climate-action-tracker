export type CityInput = {
  name: string;
  /** Tons of CO2 per year. */
  baselineEmissions: number;
  targetYear: number;
  /** A PNG in base64. Without it, a saved city keeps its map. */
  mapImage?: string;
};

export type City = Omit<CityInput, 'mapImage'> & {
  id: string;
  slug: string;
  /** Null when the city has no map. */
  mapVersion: string | null;
};
