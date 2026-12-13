import { z } from 'zod';

const port = z.coerce.number().int().min(1).max(65535);

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  API_PORT: port.default(3333),
  DB_HOST: z.string().min(1).default('localhost'),
  DB_PORT: port.default(5433),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1),
  // OpenStreetMap search. Its usage policy asks for both to be configurable.
  NOMINATIM_URL: z.url().default('https://nominatim.openstreetmap.org'),
  OSM_USER_AGENT: z.string().min(1).default('city-climate-action-tracker/0.1'),
  JWT_SECRET: z.string().min(32),
  // An empty value in .env means "not configured".
  ANTHROPIC_API_KEY: z
    .string()
    .optional()
    .transform((value) => value?.trim() || undefined),
  ANTHROPIC_MODEL: z.string().min(1).default('claude-haiku-5-5'),
});

export type Env = z.output<typeof envSchema>;

/** Throws at startup, naming every invalid variable. */
export function parseEnv(source: Record<string, unknown>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}
