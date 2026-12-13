import { fitPlace, MAP_SIZE, project } from './mercator';

const place = (bounds: {
  south: number;
  north: number;
  west: number;
  east: number;
}) => ({ id: '1', name: 'A', displayName: 'A', bounds, boundary: [] });

it('puts the origin of the coordinates in the middle of the world', () => {
  expect(project(0, 0, 0)).toEqual({ x: 128, y: 128 });
  expect(project(0, 0, 3)).toEqual({ x: 1024, y: 1024 });
});

it('chooses the closest zoom in which the whole place fits', () => {
  const bounds = { south: 34.766, north: 34.893, west: -82.436, east: -82.283 };
  const { center, zoom } = fitPlace(place(bounds));
  const height = (z: number) =>
    project(bounds.south, 0, z).y - project(bounds.north, 0, z).y;

  expect(center[0]).toBeCloseTo(34.8295);
  expect(center[1]).toBeCloseTo(-82.3595);
  expect(height(zoom)).toBeLessThanOrEqual(MAP_SIZE.height);
  expect(height(zoom + 1)).toBeGreaterThan(MAP_SIZE.height);
});

it('limits the zoom of a place without an area', () => {
  expect(fitPlace(place({ south: 1, north: 1, west: 2, east: 2 })).zoom).toBe(
    14,
  );
});
