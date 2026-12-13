import type { DataSourceOptions } from 'typeorm';
import type { Env } from '../core/config/env.js';
import { AdminUser } from '../modules/auth/entities/admin-user.entity.js';
import { CityMap } from '../modules/cities/entities/city-map.entity.js';
import { City } from '../modules/cities/entities/city.entity.js';
import { ClimateAction } from '../modules/climate-actions/entities/climate-action.entity.js';
import { CityMap1797189511454 } from './migrations/1797189511454-CityMap.js';
import { InitialSchema1797186757551 } from './migrations/1797186757551-InitialSchema.js';

type DatabaseEnv = Pick<
  Env,
  'DB_HOST' | 'DB_PORT' | 'DB_USER' | 'DB_PASSWORD' | 'DB_NAME'
>;

/**
 * One definition for the app, the TypeORM CLI, the seed and the tests.
 * Entities and migrations are listed by hand because file globs would load
 * TypeScript sources outside the test runner.
 */
export function buildDataSourceOptions(env: DatabaseEnv): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    entities: [AdminUser, City, CityMap, ClimateAction],
    migrations: [InitialSchema1797186757551, CityMap1797189511454],
    synchronize: false,
  };
}
