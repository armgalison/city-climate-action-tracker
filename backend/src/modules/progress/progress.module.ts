import { Module } from '@nestjs/common';
import { SharedModule } from '../../shared/shared.module.js';
import { CitiesModule } from '../cities/cities.module.js';
import { ClimateActionsModule } from '../climate-actions/climate-actions.module.js';
import { ProgressController } from './progress.controller.js';
import { ProgressService } from './progress.service.js';

/** Projected emissions, sector breakdown and the on-track verdict of a city. */
@Module({
  imports: [CitiesModule, ClimateActionsModule, SharedModule],
  controllers: [ProgressController],
  providers: [ProgressService],
})
export class ProgressModule {}
