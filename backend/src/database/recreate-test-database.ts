import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Client } from 'pg';
import { parseEnv } from '../core/config/env.js';

/** Drops and creates the database named by DB_NAME, which must end in `_test`. */
export async function recreateTestDatabase() {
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

// Also a script, which the end-to-end tests run.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await recreateTestDatabase();
}
