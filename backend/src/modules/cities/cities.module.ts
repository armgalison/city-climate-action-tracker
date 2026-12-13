import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedModule } from '../../shared/shared.module.js';
import { CitiesController } from './cities.controller.js';
import { CitiesService } from './cities.service.js';
import { CityMap } from './entities/city-map.entity.js';
import { City } from './entities/city.entity.js';

/** Cities, with their baseline emissions and target year. */
@Module({
  imports: [TypeOrmModule.forFeature([City, CityMap]), SharedModule],
  controllers: [CitiesController],
  providers: [CitiesService],
  exports: [CitiesService],
})
export class CitiesModule {}
