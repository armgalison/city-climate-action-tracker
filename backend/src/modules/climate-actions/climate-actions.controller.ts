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
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiErrors,
  CITY_NOT_FOUND,
  INVALID_FIELDS,
} from '../../shared/errors/api-errors.decorator.js';
import { Public } from '../auth/public.decorator.js';
import { ClimateActionsService } from './climate-actions.service.js';
import { ClimateAction } from './entities/climate-action.entity.js';
import { SaveClimateActionDto } from './dto/save-climate-action.dto.js';

const ACTION_NOT_FOUND = { other: 'The city does not have this action.' };

@ApiTags('Climate actions')
@ApiParam({ name: 'slug', example: 'greenville' })
@Controller('cities/:slug/actions')
export class ClimateActionsController {
  constructor(private readonly actions: ClimateActionsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List the climate actions of a city' })
  @ApiOkResponse({ type: [ClimateAction] })
  @ApiErrors({ 404: [CITY_NOT_FOUND] })
  findAll(@Param('slug') slug: string) {
    return this.actions.findByCity(slug);
  }

  @Post()
  @ApiOperation({ summary: 'Add a climate action to a city' })
  @ApiCreatedResponse({ type: ClimateAction })
  @ApiErrors({
    400: [INVALID_FIELDS, 'COMPLETED_ACTION_IN_FUTURE'],
    404: [CITY_NOT_FOUND],
  })
  create(@Param('slug') slug: string, @Body() dto: SaveClimateActionDto) {
    return this.actions.create(slug, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Replace a climate action' })
  @ApiOkResponse({ type: ClimateAction })
  @ApiErrors({
    400: [INVALID_FIELDS, 'COMPLETED_ACTION_IN_FUTURE'],
    404: [CITY_NOT_FOUND, ACTION_NOT_FOUND],
  })
  update(
    @Param('slug') slug: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SaveClimateActionDto,
  ) {
    return this.actions.update(slug, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a climate action' })
  @ApiNoContentResponse({ description: 'Deleted.' })
  @ApiErrors({
    400: [{ other: 'The id is not a UUID.' }],
    404: [CITY_NOT_FOUND, ACTION_NOT_FOUND],
  })
  remove(@Param('slug') slug: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.actions.remove(slug, id);
  }
}
