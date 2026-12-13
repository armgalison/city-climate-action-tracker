/**
 * Error bodies carry a stable `code`, which clients translate. `message` is for
 * developers.
 */
export type ErrorCode =
  | 'CITY_NAME_TAKEN'
  | 'TARGET_YEAR_NOT_IN_FUTURE'
  | 'COMPLETED_ACTION_IN_FUTURE'
  | 'INVALID_MAP_IMAGE'
  | 'PLACES_UNAVAILABLE'
  | 'INVALID_CREDENTIALS'
  | 'IMPORT_UNAVAILABLE'
  | 'IMPORT_FAILED';

export function apiError(code: ErrorCode, message: string) {
  return { code, message };
}
