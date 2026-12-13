import type { LanguageModel } from 'ai';
import { overrideModels } from '@nestjs/ai/testing';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { existsSync } from 'node:fs';
import { Client } from 'pg';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';
import { parseEnv } from '../src/core/config/env.js';
import { seed } from '../src/database/seed.js';
import { ClockService } from '../src/shared/clock/clock.service.js';

export const ADMIN = { email: 'admin@example.com', password: 'test-password' };

/** A freshly migrated and seeded app whose current year is always 2026. */
export async function createTestApp(model: LanguageModel) {
  await recreateDatabase();
  const moduleRef = await overrideModels(
    Test.createTestingModule({ imports: [AppModule] }),
    { default: model },
  )
    .overrideProvider(ClockService)
    .useValue({ currentYear: () => 2026 })
    .compile();
  moduleRef.useLogger(false);

  const app = moduleRef.createNestApplication<NestFastifyApplication>(
    new FastifyAdapter(),
  );
  await configureApp(app);
  await app.init();

  const dataSource = app.get(DataSource);
  await dataSource.runMigrations();
  await seed(dataSource, ADMIN);
  return app;
}

async function recreateDatabase() {
  if (existsSync('../.env')) process.loadEnvFile('../.env');
  const env = parseEnv(process.env);
  // Guards the development data against a wrong configuration.
  if (!env.DB_NAME.endsWith('_test')) {
    throw new Error(`Refusing to drop "${env.DB_NAME}"`);
  }
  const client = new Client({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: 'postgres',
  });
  await client.connect();
  try {
    await client.query(`DROP DATABASE IF EXISTS "${env.DB_NAME}" WITH (FORCE)`);
    await client.query(`CREATE DATABASE "${env.DB_NAME}"`);
  } finally {
    await client.end();
  }
}
