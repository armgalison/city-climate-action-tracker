import { z } from 'zod';
import { MAX_TONS, MAX_YEAR, MIN_YEAR } from '../../shared/limits.js';
import { SECTORS, STATUSES } from '../climate-actions/climate-action.types.js';

/**
 * What the model is asked for. The limits are checked afterwards, in
 * `toActionDraft`: one implausible number must not discard the other fields.
 */
export const extractionSchema = z.object({
  title: z
    .string()
    .nullable()
    .describe('A short name for the initiative, at most 8 words, no amounts.'),
  sector: z
    .enum(SECTORS)
    .nullable()
    .describe(
      'What the initiative changes. Electricity and street lighting are energy; heating, cooling and retrofits of buildings are buildings.',
    ),
  annualReduction: z
    .number()
    .nullable()
    .describe(
      'Tons of CO2 avoided per year, exactly as the text states it. Null when the text gives no yearly amount.',
    ),
  status: z
    .enum(STATUSES)
    .nullable()
    .describe(
      'planned: approved, proposed or being planned. in_progress: work has begun. completed: finished or fully deployed.',
    ),
  startYear: z
    .number()
    .nullable()
    .describe(
      'The year the reduction begins. When the text only says when the work will be finished, use that year.',
    ),
});

export type ActionDraft = z.output<typeof extractionSchema>;

/** Empties every field that could not be saved, so that the admin fills it in. */
export function toActionDraft(
  extraction: z.output<typeof extractionSchema>,
): ActionDraft {
  return {
    ...extraction,
    title: extraction.title?.trim().slice(0, 200) || null,
    annualReduction: wholeNumberWithin(extraction.annualReduction, 1, MAX_TONS),
    startYear: wholeNumberWithin(extraction.startYear, MIN_YEAR, MAX_YEAR),
  };
}

function wholeNumberWithin(value: number | null, min: number, max: number) {
  if (value === null) return null;
  const rounded = Math.round(value);
  return rounded >= min && rounded <= max ? rounded : null;
}
