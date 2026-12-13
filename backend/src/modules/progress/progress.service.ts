import { Injectable } from '@nestjs/common';
import { ClockService } from '../../shared/clock/clock.service.js';
import { CitiesService } from '../cities/cities.service.js';
import { ClimateActionsService } from '../climate-actions/climate-actions.service.js';
import { calculateProgress } from './calculate-progress.js';

@Injectable()
export class ProgressService {
  constructor(
    private readonly cities: CitiesService,
    private readonly actions: ClimateActionsService,
    private readonly clock: ClockService,
  ) {}

  async forCity(slug: string) {
    const city = await this.cities.findBySlug(slug);
    return calculateProgress({
      baselineEmissions: city.baselineEmissions,
      targetYear: city.targetYear,
      currentYear: this.clock.currentYear(),
      actions: await this.actions.findByCityId(city.id),
    });
  }
}
