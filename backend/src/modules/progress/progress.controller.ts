import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiErrors,
  CITY_NOT_FOUND,
} from '../../shared/errors/api-errors.decorator.js';
import { Public } from '../auth/public.decorator.js';
import { Progress } from './progress.js';
import { ProgressService } from './progress.service.js';

@ApiTags('Progress')
@Controller('cities/:slug/progress')
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Get the progress of a city',
    description:
      'There is no emissions growth. A planned action counts from next year at the earliest, because it cannot have reduced anything yet.',
  })
  @ApiParam({ name: 'slug', example: 'greenville' })
  @ApiOkResponse({ type: Progress })
  @ApiErrors({ 404: [CITY_NOT_FOUND] })
  find(@Param('slug') slug: string) {
    return this.progress.forCity(slug);
  }
}
