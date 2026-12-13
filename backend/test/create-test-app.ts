import type { LanguageModel } from 'ai';
import { overrideModels } from '@nestjs/ai/testing';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp, createHttpAdapter } from '../src/configure-app.js';
import { recreateTestDatabase } from '../src/database/recreate-test-database.js';
import { seed } from '../src/database/seed.js';
import { ClockService } from '../src/shared/clock/clock.service.js';

export const ADMIN = { email: 'admin@example.com', password: 'test-password' };

/** A freshly migrated and seeded app whose current year is always 2026. */
export async function createTestApp(model: LanguageModel) {
  await recreateTestDatabase();
  const moduleRef = await overrideModels(
    Test.createTestingModule({ imports: [AppModule] }),
    { default: model },
  )
    .overrideProvider(ClockService)
    .useValue({ currentYear: () => 2026 })
    .compile();
  moduleRef.useLogger(false);

  const app =
    moduleRef.createNestApplication<NestFastifyApplication>(
      createHttpAdapter(),
    );
  await configureApp(app);
  await app.init();

  const dataSource = app.get(DataSource);
  await dataSource.runMigrations();
  await seed(dataSource, ADMIN);
  return app;
}
