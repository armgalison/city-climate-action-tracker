import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import {
  ApiOkResponse,
  type ApiResponseSchemaHost,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { z } from 'zod';
import {
  ApiErrors,
  INVALID_FIELDS,
} from '../../shared/errors/api-errors.decorator.js';
import { extractionSchema } from './action-draft.js';
import { ActionImportService } from './action-import.service.js';
import { ExtractActionDto } from './dto/extract-action.dto.js';

// The model and the docs share one schema.
const draftSchema = z.toJSONSchema(extractionSchema, {
  target: 'openapi-3.0',
}) as ApiResponseSchemaHost['schema'];

@ApiTags('Import')
@Controller('action-drafts')
export class ActionImportController {
  constructor(private readonly actionImport: ActionImportService) {}

  /** 200 and not 201: a draft is returned, never stored. */
  @Post()
  @HttpCode(200)
  @ApiOperation({
    summary: 'Extract an action draft from free text',
    description:
      'Nothing is stored. A fact that the text does not state is null. Each call uses a paid language model.',
  })
  @ApiOkResponse({ schema: draftSchema })
  @ApiErrors({
    400: [INVALID_FIELDS],
    502: ['IMPORT_FAILED'],
    503: ['IMPORT_UNAVAILABLE'],
  })
  extract(@Body() { text }: ExtractActionDto) {
    return this.actionImport.extract(text);
  }
}
