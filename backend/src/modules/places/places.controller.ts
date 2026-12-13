import { Controller, Get, Query } from '@nestjs/common';
import { SearchPlacesDto } from './dto/search-places.dto.js';
import { PlacesService } from './places.service.js';

/** Not public: the search has a small budget, which only the admins may spend. */
@Controller('places')
export class PlacesController {
  constructor(private readonly places: PlacesService) {}

  @Get()
  search(@Query() { q, language }: SearchPlacesDto) {
    return this.places.search(q, language);
  }
}
