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
import type { FastifyReply } from 'fastify';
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

  @Public()
  @Get(':slug/map')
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
  create(@Body() dto: SaveCityDto) {
    return this.cities.create(dto);
  }

  @Put(':slug')
  update(@Param('slug') slug: string, @Body() dto: SaveCityDto) {
    return this.cities.update(slug, dto);
  }
}
