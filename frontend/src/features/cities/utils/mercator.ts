import type { MapView, Place } from '../types/place.types';

/** The size in pixels of the map that the admin sees, and of the saved image. */
export const MAP_SIZE = { width: 640, height: 320 };
export const TILE_SIZE = 256;

const MAX_ZOOM = 14;

/** Web Mercator pixels from the top left corner of the world. */
export function project(latitude: number, longitude: number, zoom: number) {
  const worldSize = TILE_SIZE * 2 ** zoom;
  const sin = Math.sin((latitude * Math.PI) / 180);
  return {
    x: ((longitude + 180) / 360) * worldSize,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * worldSize,
  };
}

/** The closest view in which the whole place fits. */
export function fitPlace({ bounds }: Place): MapView {
  const { south, north, west, east } = bounds;
  const topLeft = project(north, west, 0);
  const bottomRight = project(south, east, 0);
  const scale = Math.min(
    MAP_SIZE.width / (bottomRight.x - topLeft.x),
    MAP_SIZE.height / (bottomRight.y - topLeft.y),
  );
  return {
    center: [(south + north) / 2, (west + east) / 2],
    zoom: Math.min(Math.max(Math.floor(Math.log2(scale)), 1), MAX_ZOOM),
  };
}
