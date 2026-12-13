import en from './locales/en/translation.json';
import ptBR from './locales/pt-BR/translation.json';

function keysOf(node: object, prefix = ''): string[] {
  return Object.entries(node).flatMap(([key, value]: [string, unknown]) =>
    typeof value === 'object' && value !== null
      ? keysOf(value, `${prefix}${key}.`)
      : `${prefix}${key}`,
  );
}

it('translates exactly the same keys in every language', () => {
  expect(keysOf(ptBR).sort()).toEqual(keysOf(en).sort());
});
