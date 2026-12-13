import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { Public } from '../auth/public.decorator.js';
import { CitiesService } from './cities.service.js';
import { SaveCityDto } from './dto/save-city.dto.js';

@Controller('cities')
export class CitiesController {
  constructor(private readonly cities: CitiesService) {}

  @Public()
  @Get()
  findAll() {
    return this.cities.findAll();
  }

  @Public()
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.cities.findBySlug(slug);
  }

  @Post()
  create(@Body() dto: SaveCityDto) {
    return this.cities.create(dto);
  }

  @Put(':slug')
  update(@Param('slug') slug: string, @Body() dto: SaveCityDto) {
    return this.cities.update(slug, dto);
  }
}
