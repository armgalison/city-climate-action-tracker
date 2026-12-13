import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { FastifyReply } from 'fastify';
import {
  ApiErrors,
  CITY_NOT_FOUND,
  INVALID_FIELDS,
} from '../../shared/errors/api-errors.decorator.js';
import { Public } from '../auth/public.decorator.js';
import { CitiesService } from './cities.service.js';
import { City } from './entities/city.entity.js';
import { SaveCityDto } from './dto/save-city.dto.js';

const ApiSlug = () => ApiParam({ name: 'slug', example: 'greenville' });

@ApiTags('Cities')
@Controller('cities')
export class CitiesController {
  constructor(private readonly cities: CitiesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List the cities by name' })
  @ApiOkResponse({ type: [City] })
  findAll() {
    return this.cities.findAll();
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get a city' })
  @ApiSlug()
  @ApiOkResponse({ type: City })
  @ApiErrors({ 404: [CITY_NOT_FOUND] })
  findOne(@Param('slug') slug: string) {
    return this.cities.findBySlug(slug);
  }

  @Public()
  @Get(':slug/map')
  @ApiOperation({ summary: 'Get the map image of a city' })
  @ApiSlug()
  @ApiQuery({
    name: 'v',
    required: false,
    description:
      'The `mapVersion` of the city. With the current one, the answer can be cached forever.',
  })
  @ApiProduces('image/png')
  @ApiOkResponse({ schema: { type: 'string', format: 'binary' } })
  @ApiErrors({ 404: [{ other: 'There is no such city, or it has no map.' }] })
  async findMap(
    @Param('slug') slug: string,
    @Query('v') version: string | undefined,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    const map = await this.cities.findMap(slug);
    // An address with the current version never changes its content.
    void reply.header(
      'Cache-Control',
      version === map.version
        ? 'public, max-age=31536000, immutable'
        : 'no-cache',
    );
    return new StreamableFile(map.image, { type: 'image/png' });
  }

  @Post()
  @ApiOperation({
    summary: 'Create a city',
    description: 'The slug comes from the name.',
  })
  @ApiCreatedResponse({ type: City })
  @ApiErrors({
    400: [INVALID_FIELDS, 'TARGET_YEAR_NOT_IN_FUTURE', 'INVALID_MAP_IMAGE'],
    409: ['CITY_NAME_TAKEN'],
  })
  create(@Body() dto: SaveCityDto) {
    return this.cities.create(dto);
  }

  @Put(':slug')
  @ApiOperation({
    summary: 'Replace the details of a city',
    description: 'The slug stays the same when the name changes.',
  })
  @ApiSlug()
  @ApiOkResponse({ type: City })
  @ApiErrors({
    400: [INVALID_FIELDS, 'TARGET_YEAR_NOT_IN_FUTURE', 'INVALID_MAP_IMAGE'],
    404: [CITY_NOT_FOUND],
  })
  update(@Param('slug') slug: string, @Body() dto: SaveCityDto) {
    return this.cities.update(slug, dto);
  }
}
