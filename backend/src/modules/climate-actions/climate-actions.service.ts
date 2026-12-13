import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClockService } from '../../shared/clock/clock.service.js';
import { apiError } from '../../shared/errors/api-errors.js';
import { CitiesService } from '../cities/cities.service.js';
import type { SaveClimateActionDto } from './dto/save-climate-action.dto.js';
import { ClimateAction } from './entities/climate-action.entity.js';

@Injectable()
export class ClimateActionsService {
  constructor(
    @InjectRepository(ClimateAction)
    private readonly actions: Repository<ClimateAction>,
    private readonly cities: CitiesService,
    private readonly clock: ClockService,
  ) {}

  async findByCity(slug: string) {
    const city = await this.cities.findBySlug(slug);
    return this.findByCityId(city.id);
  }

  findByCityId(cityId: string) {
    return this.actions.find({
      where: { cityId },
      order: { startYear: 'ASC', title: 'ASC' },
    });
  }

  async create(slug: string, dto: SaveClimateActionDto) {
    this.assertNotCompletedInFuture(dto);
    const city = await this.cities.findBySlug(slug);
    return this.actions.save(this.actions.create({ ...dto, cityId: city.id }));
  }

  async update(slug: string, id: string, dto: SaveClimateActionDto) {
    this.assertNotCompletedInFuture(dto);
    const action = await this.findOne(slug, id);
    return this.actions.save(this.actions.merge(action, dto));
  }

  async remove(slug: string, id: string) {
    await this.actions.remove(await this.findOne(slug, id));
  }

  /** Finds an action only through its own city. */
  private async findOne(slug: string, id: string) {
    const city = await this.cities.findBySlug(slug);
    const action = await this.actions.findOneBy({ id, cityId: city.id });
    if (!action) throw new NotFoundException(`Climate action ${id} not found`);
    return action;
  }

  private assertNotCompletedInFuture(dto: SaveClimateActionDto) {
    if (
      dto.status === 'completed' &&
      dto.startYear > this.clock.currentYear()
    ) {
      throw new BadRequestException(
        apiError(
          'COMPLETED_ACTION_IN_FUTURE',
          'A completed action cannot start in the future',
        ),
      );
    }
  }
}
