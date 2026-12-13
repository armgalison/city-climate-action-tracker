import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { ClockService } from '../../shared/clock/clock.service.js';
import { apiError } from '../../shared/errors/api-errors.js';
import type { SaveCityDto } from './dto/save-city.dto.js';
import { City } from './entities/city.entity.js';
import { slugify } from './slug.js';

const UNIQUE_VIOLATION = '23505';

@Injectable()
export class CitiesService {
  constructor(
    @InjectRepository(City) private readonly cities: Repository<City>,
    private readonly clock: ClockService,
  ) {}

  findAll() {
    return this.cities.find({ order: { name: 'ASC' } });
  }

  async findBySlug(slug: string) {
    const city = await this.cities.findOneBy({ slug });
    if (!city) throw new NotFoundException(`City "${slug}" not found`);
    return city;
  }

  async create(dto: SaveCityDto) {
    this.assertTargetYearInFuture(dto.targetYear);
    const slug = slugify(dto.name) || `city-${randomUUID().slice(0, 8)}`;
    try {
      return await this.cities.save(this.cities.create({ ...dto, slug }));
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          apiError('CITY_NAME_TAKEN', `City "${slug}" already exists`),
        );
      }
      throw error;
    }
  }

  async update(slug: string, dto: SaveCityDto) {
    this.assertTargetYearInFuture(dto.targetYear);
    const city = await this.findBySlug(slug);
    return this.cities.save(this.cities.merge(city, dto));
  }

  private assertTargetYearInFuture(targetYear: number) {
    if (targetYear <= this.clock.currentYear()) {
      throw new BadRequestException(
        apiError(
          'TARGET_YEAR_NOT_IN_FUTURE',
          'targetYear must be later than the current year',
        ),
      );
    }
  }
}

function isUniqueViolation(error: unknown) {
  return (
    error instanceof QueryFailedError &&
    (error.driverError as { code?: string }).code === UNIQUE_VIOLATION
  );
}
