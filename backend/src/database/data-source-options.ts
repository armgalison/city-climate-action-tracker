import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import type { Env } from '../core/config/env.js';

type DatabaseEnv = Pick<
  Env,
  'DB_HOST' | 'DB_PORT' | 'DB_USER' | 'DB_PASSWORD' | 'DB_NAME'
>;

const root = join(import.meta.dirname, '..');

/** One definition for the running app and the TypeORM CLI. */
export function buildDataSourceOptions(env: DatabaseEnv): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    entities: [join(root, 'modules/**/*.entity.{js,ts}')],
    migrations: [join(root, 'database/migrations/*.{js,ts}')],
    synchronize: false,
  };
}
