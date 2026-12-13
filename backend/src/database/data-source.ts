import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { parseEnv } from '../core/config/env.js';
import { buildDataSourceOptions } from './data-source-options.js';

// Entry point of the TypeORM CLI, which runs outside Nest.
const envFile = '../.env';
if (existsSync(envFile)) process.loadEnvFile(envFile);

export default new DataSource(buildDataSourceOptions(parseEnv(process.env)));
