import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiErrors,
  INVALID_FIELDS,
} from '../../shared/errors/api-errors.decorator.js';
import { SearchPlacesDto } from './dto/search-places.dto.js';
import { Place } from './place.js';
import { PlacesService } from './places.service.js';

/** Not public: the search has a small budget, which only the admins may spend. */
@ApiTags('Places')
@Controller('places')
export class PlacesController {
  constructor(private readonly places: PlacesService) {}

  @Get()
  @ApiOperation({
    summary: 'Find cities by name',
    description:
      'Up to 5 results from OpenStreetMap, © OpenStreetMap contributors. Its policy allows one request per second for the whole application and forbids searching while a person types.',
  })
  @ApiOkResponse({ type: [Place] })
  @ApiErrors({ 400: [INVALID_FIELDS], 502: ['PLACES_UNAVAILABLE'] })
  search(@Query() { q, language }: SearchPlacesDto) {
    return this.places.search(q, language);
  }
}
