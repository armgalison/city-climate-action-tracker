import { parseEnv } from './env.js';

const required = {
  DB_USER: 'climate',
  DB_PASSWORD: 'secret',
  DB_NAME: 'climate_tracker',
  JWT_SECRET: 'a-secret-with-at-least-32-characters',
};

describe('parseEnv', () => {
  it('applies defaults and converts ports to numbers', () => {
    const env = parseEnv({ ...required, DB_PORT: '6000' });

    expect(env.DB_PORT).toBe(6000);
    expect(env.API_PORT).toBe(3333);
  });

  it('treats an empty API key as not configured', () => {
    expect(
      parseEnv({ ...required, ANTHROPIC_API_KEY: '' }).ANTHROPIC_API_KEY,
    ).toBeUndefined();
  });

  it('names the variables that are missing', () => {
    expect(() => parseEnv({ DB_USER: 'climate' })).toThrow(
      /DB_PASSWORD[\s\S]*DB_NAME/,
    );
  });
});
