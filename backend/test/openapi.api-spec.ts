import { FakeModel } from '@nestjs/ai/testing';
import { RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants.js';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { OpenAPIObject } from '@nestjs/swagger';
import { IS_PUBLIC } from '../src/modules/auth/public.decorator.js';
import { createTestApp } from './create-test-app.js';

type Schema = { properties?: Record<string, unknown>; required?: string[] };

describe('API docs', () => {
  let app: NestFastifyApplication;
  let document: OpenAPIObject;

  beforeAll(async () => {
    app = await createTestApp(new FakeModel([]));
    document = (await app.inject('/api/docs-json')).json<OpenAPIObject>();
  }, 30_000);

  afterAll(() => app?.close());

  const operations = () =>
    Object.entries(document.paths).flatMap(([path, item]) =>
      (['get', 'post', 'put', 'delete'] as const).flatMap((method) => {
        const operation = item[method];
        return operation
          ? [{ route: `${method.toUpperCase()} ${path}`, operation }]
          : [];
      }),
    );

  it('serves the page to anyone', async () => {
    const page = await app.inject('/api/docs');

    expect(page.statusCode).toBe(200);
    expect(page.body).toContain('City Climate Action Tracker API');
  });

  it('describes every route and its answers', () => {
    expect(operations().length).toBeGreaterThan(10);
    for (const { route, operation } of operations()) {
      expect(operation.summary, route).toBeTruthy();
      expect(operation.tags, route).toHaveLength(1);
      const success = Object.entries(operation.responses).filter(([status]) =>
        status.startsWith('2'),
      );
      expect(success, route).toHaveLength(1);
      const [status, response] = success[0];
      if (status !== '204') expect(response, route).toHaveProperty('content');
    }
  });

  it('shows only the errors that a route can answer', () => {
    const create = document.paths['/api/cities']?.post;

    expect(create?.responses['409']).toMatchObject({
      content: {
        'application/json': {
          examples: { CITY_NAME_TAKEN: { value: { code: 'CITY_NAME_TAKEN' } } },
        },
      },
    });
    expect(JSON.stringify(create?.responses['400'])).not.toContain(
      'CITY_NAME_TAKEN',
    );
  });

  it('marks as public exactly the routes that the guard opens', () => {
    const scanner = new MetadataScanner();
    const opened = app
      .get(DiscoveryService, { strict: false })
      .getControllers()
      .flatMap(({ metatype, instance }) => {
        const prototype = Object.getPrototypeOf(instance) as object;
        return scanner.getAllMethodNames(prototype).flatMap((name) => {
          const handler = Reflect.get(prototype, name) as object;
          const method = Reflect.getMetadata(METHOD_METADATA, handler) as
            RequestMethod | undefined;
          const isPublic = [handler, metatype as object].some((target) =>
            Reflect.getMetadata(IS_PUBLIC, target),
          );
          if (method === undefined || !isPublic) return [];
          const path = [
            'api',
            Reflect.getMetadata(PATH_METADATA, metatype as object) as string,
            Reflect.getMetadata(PATH_METADATA, handler) as string,
          ]
            .filter((part) => part !== '/')
            .join('/')
            .replaceAll(/:(\w+)/g, '{$1}');
          return [`${RequestMethod[method]} /${path}`];
        });
      });

    const documented = operations().filter(
      ({ operation }) => operation.security,
    );
    expect(documented.map(({ route }) => route).toSorted()).toEqual(
      opened.toSorted(),
    );
    for (const { route, operation } of operations()) {
      if (!operation.security) {
        expect(operation.responses, route).toHaveProperty('401');
      }
    }
  });

  it.each([
    ['City', '/cities/greenville'],
    ['ClimateAction', '/cities/greenville/actions'],
    ['Progress', '/cities/greenville/progress'],
  ])('describes the fields that a %s really has', async (name, url) => {
    const body = (await app.inject(`/api${url}`)).json<object | object[]>();
    const schema = document.components?.schemas?.[name] as Schema;

    const item = Array.isArray(body) ? (body[0] as object) : body;
    expect(Object.keys(schema.properties ?? {}).toSorted()).toEqual(
      Object.keys(item).toSorted(),
    );
    expect(schema.required?.toSorted()).toEqual(Object.keys(item).toSorted());
  });
});
