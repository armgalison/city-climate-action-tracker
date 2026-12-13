import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedModule } from '../../shared/shared.module.js';
import { CitiesModule } from '../cities/cities.module.js';
import { ClimateActionsController } from './climate-actions.controller.js';
import { ClimateActionsService } from './climate-actions.service.js';
import { ClimateAction } from './entities/climate-action.entity.js';

/** The climate actions of a city. */
@Module({
  imports: [
    TypeOrmModule.forFeature([ClimateAction]),
    CitiesModule,
    SharedModule,
  ],
  controllers: [ClimateActionsController],
  providers: [ClimateActionsService],
  exports: [ClimateActionsService],
})
export class ClimateActionsModule {}
