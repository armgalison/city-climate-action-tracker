import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { Public } from '../auth/public.decorator.js';
import { ClimateActionsService } from './climate-actions.service.js';
import { SaveClimateActionDto } from './dto/save-climate-action.dto.js';

@Controller('cities/:slug/actions')
export class ClimateActionsController {
  constructor(private readonly actions: ClimateActionsService) {}

  @Public()
  @Get()
  findAll(@Param('slug') slug: string) {
    return this.actions.findByCity(slug);
  }

  @Post()
  create(@Param('slug') slug: string, @Body() dto: SaveClimateActionDto) {
    return this.actions.create(slug, dto);
  }

  @Put(':id')
  update(
    @Param('slug') slug: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SaveClimateActionDto,
  ) {
    return this.actions.update(slug, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('slug') slug: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.actions.remove(slug, id);
  }
}
