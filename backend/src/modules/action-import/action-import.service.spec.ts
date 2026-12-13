import { AiModelError, AiModule, AiOutputError } from '@nestjs/ai';
import { FakeModel, providerError } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { EnvService } from '../../core/config/env.service.js';
import { ActionImportService } from './action-import.service.js';

const led = {
  title: 'LED street lighting conversion',
  sector: 'energy',
  annualReduction: 9500,
  status: 'planned',
  startYear: 2027,
};

async function setUp(model: FakeModel, apiKey: string | undefined = 'key') {
  const moduleRef = await Test.createTestingModule({
    imports: [
      AiModule.forRoot({
        models: { default: model },
        defaults: { retry: { attempts: 1 } },
      }),
    ],
    providers: [
      ActionImportService,
      { provide: EnvService, useValue: { get: () => apiKey } },
    ],
  }).compile();
  moduleRef.useLogger(false);
  return moduleRef.get(ActionImportService);
}

describe('ActionImportService', () => {
  it('returns the draft and sends the text as a marked passage', async () => {
    const model = new FakeModel([{ object: led }]);
    const service = await setUp(model);

    await expect(service.extract('Convert the lights.')).resolves.toEqual(led);
    expect(model.lastCall?.lastUserMessage).toBe(
      '<passage>\nConvert the lights.\n</passage>',
    );
  });

  it('keeps missing fields empty', async () => {
    const draft = { ...led, annualReduction: null, status: null };
    const service = await setUp(new FakeModel([{ object: draft }]));

    await expect(service.extract('text')).resolves.toEqual(draft);
  });

  it('empties values that could not be saved and keeps the others', async () => {
    const service = await setUp(
      new FakeModel([
        { object: { ...led, title: ' ', annualReduction: -5, startYear: 27 } },
      ]),
    );

    await expect(service.extract('text')).resolves.toEqual({
      ...led,
      title: null,
      annualReduction: null,
      startYear: null,
    });
  });

  it('is unavailable without an API key and never calls the model', async () => {
    const model = new FakeModel([{ object: led }]);
    const service = await setUp(model, '');

    await expect(service.extract('text')).rejects.toMatchObject({
      status: 503,
      response: { code: 'IMPORT_UNAVAILABLE' },
    });
    expect(model.calls).toHaveLength(0);
  });

  it.each([
    ['the provider fails', providerError(500), AiModelError],
    ['the answer is not a draft', { text: 'Sorry!' }, AiOutputError],
  ])('reports a failed import when %s', async (_case, answer, cause) => {
    const model = new FakeModel([answer]);
    const service = await setUp(model);

    await expect(service.extract('text')).rejects.toMatchObject({
      status: 502,
      response: { code: 'IMPORT_FAILED' },
      cause: expect.any(cause) as unknown,
    });
    expect(model.calls).toHaveLength(1);
  });
});
