import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import {
  DocumentBuilder,
  getSchemaPath,
  type OpenAPIObject,
  SwaggerModule,
} from '@nestjs/swagger';
import { SESSION_COOKIE } from '../../modules/auth/session.js';
import { HttpError } from '../../shared/errors/api-errors.js';

const DESCRIPTION = `
Cities, their climate actions and their progress toward net zero.

**Access.** Reading is public. Routes with a padlock need the session of a City
Admin: call \`POST /api/auth/login\` on this page and the browser keeps the cookie
for the other calls.

**Units.** Emissions and reductions are whole tons of CO₂ per year.

**Errors.** An error that a person can act on has a stable \`code\`. The others have
the \`statusCode\` and \`message\` of NestJS.
`;

/** Serves the interactive docs at `/api/docs` and the document at `/api/docs-json`. */
export function setupOpenApi(app: NestFastifyApplication) {
  SwaggerModule.setup('docs', app, () => createOpenApiDocument(app), {
    useGlobalPrefix: true,
    customSiteTitle: 'City Climate Action Tracker API',
  });
}

export function createOpenApiDocument(app: NestFastifyApplication) {
  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('City Climate Action Tracker API')
      .setDescription(DESCRIPTION)
      .setVersion('0.1.0')
      .addTag('Cities', 'Cities and their maps')
      .addTag('Climate actions', 'What each city does to cut its emissions')
      .addTag('Progress', 'The projection and the on-track verdict')
      .addTag('Import', 'Action drafts from free text')
      .addTag('Places', 'City search in OpenStreetMap')
      .addTag('Session', 'Sign in and out')
      .addTag('Health')
      .addCookieAuth(
        SESSION_COOKIE,
        { type: 'apiKey', in: 'cookie' },
        'session',
      )
      // As in the guard, a route is closed unless `@Public()` opens it.
      .addSecurityRequirements('session')
      .build(),
  );
  documentMissingSession(document);
  return document;
}

function documentMissingSession(document: OpenAPIObject) {
  for (const path of Object.values(document.paths)) {
    for (const operation of [path.get, path.post, path.put, path.delete]) {
      if (!operation || operation.security) continue;
      operation.responses['401'] = {
        description: 'There is no session, or it has expired.',
        content: {
          'application/json': {
            schema: { $ref: getSchemaPath(HttpError) },
            example: { statusCode: 401, message: 'Unauthorized' },
          },
        },
      };
    }
  }
}
