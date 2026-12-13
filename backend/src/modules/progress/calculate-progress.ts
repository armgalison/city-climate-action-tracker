import {
  type Sector,
  SECTORS,
  type Status,
  STATUSES,
} from '../climate-actions/climate-action.types.js';

type ActionInput = {
  sector: Sector;
  status: Status;
  annualReduction: number;
  startYear: number;
};

type ProgressInput = {
  baselineEmissions: number;
  targetYear: number;
  currentYear: number;
  actions: ActionInput[];
};

/** All amounts are tons of CO2 per year. The terms are defined in CONTEXT.md. */
export function calculateProgress({
  baselineEmissions,
  targetYear,
  currentYear,
  actions,
}: ProgressInput) {
  const projectedEmissions = (year: number) =>
    Math.max(
      0,
      baselineEmissions -
        sumReductions(
          actions.filter(
            (action) => effectiveYear(action, currentYear) <= year,
          ),
        ),
    );

  // Once the target year has passed, only the current year is left to show.
  const years = Math.max(targetYear - currentYear, 0) + 1;
  const gap = projectedEmissions(targetYear);

  return {
    baselineEmissions,
    targetYear,
    currentYear,
    totalReduction: sumReductions(actions),
    bySector: SECTORS.map((sector) => ({
      sector,
      annualReduction: sumReductions(
        actions.filter((action) => action.sector === sector),
      ),
    })),
    byStatus: STATUSES.map((status) => ({
      status,
      annualReduction: sumReductions(
        actions.filter((action) => action.status === status),
      ),
    })),
    projection: Array.from({ length: years }, (_, index) => ({
      year: currentYear + index,
      emissions: projectedEmissions(currentYear + index),
    })),
    gap,
    onTrack: gap === 0,
  };
}

function effectiveYear(action: ActionInput, currentYear: number) {
  // A planned action has not started, whatever start year it was given.
  return action.status === 'planned'
    ? Math.max(action.startYear, currentYear + 1)
    : action.startYear;
}

function sumReductions(actions: ActionInput[]) {
  return actions.reduce((total, action) => total + action.annualReduction, 0);
}
