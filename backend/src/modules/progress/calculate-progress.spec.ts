import { greenville } from '../../database/seed-data.js';
import { calculateProgress } from './calculate-progress.js';

const action = {
  sector: 'energy',
  status: 'in_progress',
  annualReduction: 100,
  startYear: 2025,
} as const;

const city = { baselineEmissions: 100, targetYear: 2030, currentYear: 2026 };

describe('calculateProgress', () => {
  it('matches the Greenville reference case', () => {
    const progress = calculateProgress({ ...greenville, currentYear: 2026 });

    expect(progress).toMatchObject({
      totalReduction: 128_000,
      gap: 372_000,
      onTrack: false,
    });
    expect(progress.projection).toHaveLength(10);
    expect(progress.projection[0]).toEqual({ year: 2026, emissions: 435_000 });
    expect(progress.projection[1]).toEqual({ year: 2027, emissions: 372_000 });
    expect(progress.projection.at(-1)).toEqual({
      year: 2035,
      emissions: 372_000,
    });
    expect(progress.bySector).toEqual([
      { sector: 'transport', annualReduction: 42_000 },
      { sector: 'energy', annualReduction: 45_000 },
      { sector: 'buildings', annualReduction: 18_000 },
      { sector: 'waste', annualReduction: 8_000 },
      { sector: 'land_use', annualReduction: 15_000 },
    ]);
    expect(progress.byStatus).toEqual([
      { status: 'planned', annualReduction: 63_000 },
      { status: 'in_progress', annualReduction: 57_000 },
      { status: 'completed', annualReduction: 8_000 },
    ]);
  });

  it('is on track when the reductions exactly cover the baseline', () => {
    expect(calculateProgress({ ...city, actions: [action] })).toMatchObject({
      gap: 0,
      onTrack: true,
    });
  });

  it('is off track when one ton is missing', () => {
    expect(
      calculateProgress({
        ...city,
        actions: [{ ...action, annualReduction: 99 }],
      }),
    ).toMatchObject({ gap: 1, onTrack: false });
  });

  it('never projects emissions below zero', () => {
    const { projection } = calculateProgress({
      ...city,
      actions: [{ ...action, annualReduction: 500 }],
    });

    expect(projection.every(({ emissions }) => emissions === 0)).toBe(true);
  });

  it('counts an action that starts in the target year but not one after it', () => {
    const startingIn = (startYear: number) =>
      calculateProgress({ ...city, actions: [{ ...action, startYear }] });

    expect(startingIn(2030).onTrack).toBe(true);
    expect(startingIn(2031).onTrack).toBe(false);
  });

  it('counts an overdue planned action from next year', () => {
    const { projection } = calculateProgress({
      ...city,
      actions: [{ ...action, status: 'planned', startYear: 2020 }],
    });

    expect(projection.slice(0, 2)).toEqual([
      { year: 2026, emissions: 100 },
      { year: 2027, emissions: 0 },
    ]);
  });

  it('handles a city without actions', () => {
    expect(calculateProgress({ ...city, actions: [] })).toMatchObject({
      totalReduction: 0,
      gap: 100,
      onTrack: false,
    });
  });

  it('still judges a city whose target year has passed', () => {
    const progress = calculateProgress({
      ...city,
      targetYear: 2025,
      actions: [action],
    });

    expect(progress.onTrack).toBe(true);
    expect(progress.projection).toEqual([{ year: 2026, emissions: 0 }]);
  });
});
