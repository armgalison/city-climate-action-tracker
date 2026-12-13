export const greenville = {
  id: 'city-1',
  slug: 'greenville',
  name: 'Greenville',
  baselineEmissions: 500_000,
  targetYear: 2035,
  mapVersion: 'abc123',
};

export const oslo = {
  id: 'relation/1',
  name: 'Oslo',
  displayName: 'Oslo, Norway',
  bounds: { south: 59.8, north: 60.1, west: 10.4, east: 10.9 },
  boundary: [],
};

export const solar = {
  id: 'action-1',
  title: 'Solar panel incentive program',
  sector: 'energy',
  annualReduction: 45_000,
  status: 'in_progress',
  startYear: 2023,
};

export const progress = {
  baselineEmissions: 500_000,
  targetYear: 2035,
  currentYear: 2034,
  totalReduction: 128_000,
  bySector: [{ sector: 'energy', annualReduction: 128_000 }],
  byStatus: [{ status: 'in_progress', annualReduction: 128_000 }],
  projection: [
    { year: 2034, emissions: 435_000 },
    { year: 2035, emissions: 372_000 },
  ],
  gap: 372_000,
  onTrack: false,
};
