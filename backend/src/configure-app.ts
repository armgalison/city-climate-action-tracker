import fastifyCookie from '@fastify/cookie';
import { ValidationPipe } from '@nestjs/common';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { setupOpenApi } from './core/openapi/openapi.js';
import { MAX_MAP_BYTES } from './modules/cities/map-image.js';

/** Room for a map image, which base64 makes a third larger, and the other fields. */
const BODY_LIMIT = Math.ceil((MAX_MAP_BYTES * 4) / 3) + 10_000;

export const createHttpAdapter = () =>
  new FastifyAdapter({ bodyLimit: BODY_LIMIT });

/** HTTP setup shared by `main.ts` and the tests that boot the app. */
export async function configureApp(app: NestFastifyApplication) {
  await app.register(fastifyCookie);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  setupOpenApi(app);
  app.enableShutdownHooks();
}
