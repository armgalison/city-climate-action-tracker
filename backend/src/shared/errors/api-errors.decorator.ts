import { STATUS_CODES } from 'node:http';
import { applyDecorators } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import {
  CodedError,
  ERROR_CODES,
  type ErrorCode,
  HttpError,
} from './api-errors.js';

type Example = { summary: string; value: CodedError | HttpError };
type Answer = ErrorCode | { other: string };

/**
 * Documents the errors of a route by status: a code, or `other` for an error
 * without one. The 401 of a route that needs a session is added in `openapi.ts`.
 */
export function ApiErrors(errors: Record<number, Answer[]>) {
  return applyDecorators(
    ApiExtraModels(CodedError, HttpError),
    ...Object.entries(errors).map(([status, answers]) => {
      const codes = answers.filter((answer) => typeof answer === 'string');
      const others = answers.filter((answer) => typeof answer !== 'string');
      const schemas = [
        ...(codes.length > 0
          ? [
              {
                allOf: [
                  { $ref: getSchemaPath(CodedError) },
                  { properties: { code: { enum: codes } } },
                ],
              },
            ]
          : []),
        ...(others.length > 0 ? [{ $ref: getSchemaPath(HttpError) }] : []),
      ];

      return ApiResponse({
        status: Number(status),
        description: [
          ...others.map(({ other }) => other),
          ...codes.map((code) => `\`${code}\`: ${ERROR_CODES[code]}`),
        ].join('\n\n'),
        schema: schemas.length === 1 ? schemas[0] : { oneOf: schemas },
        examples: Object.fromEntries([
          ...others.map(({ other }): [string, Example] => [
            other,
            { summary: other, value: httpErrorExample(Number(status), other) },
          ]),
          ...codes.map((code): [string, Example] => [
            code,
            { summary: code, value: { code, message: ERROR_CODES[code] } },
          ]),
        ]),
      });
    }),
  );
}

export const httpErrorExample = (
  statusCode: number,
  message: string,
): HttpError => ({ statusCode, message, error: STATUS_CODES[statusCode] });

export const INVALID_FIELDS = { other: 'A field is missing or invalid.' };
export const CITY_NOT_FOUND = { other: 'There is no city with this slug.' };
