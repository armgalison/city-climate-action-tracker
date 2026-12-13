import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module.js';
import { ActionImportModule } from './modules/action-import/action-import.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CitiesModule } from './modules/cities/cities.module.js';
import { ClimateActionsModule } from './modules/climate-actions/climate-actions.module.js';
import { PlacesModule } from './modules/places/places.module.js';
import { ProgressModule } from './modules/progress/progress.module.js';

@Module({
  imports: [
    CoreModule,
    AuthModule,
    CitiesModule,
    ClimateActionsModule,
    PlacesModule,
    ProgressModule,
    ActionImportModule,
  ],
})
export class AppModule {}
