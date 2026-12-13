import { ApiProperty } from '@nestjs/swagger';

/** What each code means. Clients translate the code, never the message. */
export const ERROR_CODES = {
  CITY_NAME_TAKEN: 'Another city already has this name.',
  TARGET_YEAR_NOT_IN_FUTURE: 'The target year is not later than this year.',
  COMPLETED_ACTION_IN_FUTURE: 'A completed action cannot start in the future.',
  INVALID_MAP_IMAGE: 'The map image is not a PNG of at most 2 MB.',
  PLACES_UNAVAILABLE: 'OpenStreetMap did not answer the search.',
  INVALID_CREDENTIALS: 'Wrong email or password.',
  IMPORT_UNAVAILABLE: 'The server has no key for the language model.',
  IMPORT_FAILED: 'The language model did not return a usable draft.',
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;

export function apiError(code: ErrorCode, message: string): CodedError {
  return { code, message };
}

/** An error that the web app explains to the user. */
export class CodedError {
  @ApiProperty({ enum: Object.keys(ERROR_CODES) })
  code: ErrorCode;

  @ApiProperty({ description: 'For developers. It may change.' })
  message: string;
}

/** Any other error, such as an invalid field or an unknown city. */
export class HttpError {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({
    description: 'A list when several fields are invalid.',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: ['targetYear must be an integer number'],
  })
  message: string | string[];

  @ApiProperty({ required: false, example: 'Bad Request' })
  error?: string;
}
