import { slugify } from './slug.js';

it.each([
  ['Greenville', 'greenville'],
  ['São Paulo', 'sao-paulo'],
  ['  St. John’s  ', 'st-john-s'],
  ['東京', ''],
])('turns %j into %j', (name, slug) => {
  expect(slugify(name)).toBe(slug);
});
