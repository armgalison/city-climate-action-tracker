import { env } from '@/config/env';
import { TranslatedError } from '@/utils/TranslatedError';
import type { MapSelection, Position } from '../types/place.types';
import { MAP_SIZE, project, TILE_SIZE } from './mercator';

export const OUTLINE = { stroke: '#257de0', fill: '#257de040', width: 3 };

const ATTRIBUTION = '© OpenStreetMap contributors';

export const tileUrl = (x: number, y: number, zoom: number) =>
  env.tileUrl
    .replace('{z}', String(zoom))
    .replace('{x}', String(x))
    .replace('{y}', String(y));

/**
 * Draws the view that the admin is looking at and returns it as a PNG in base64.
 *
 * It runs in the browser on purpose: it needs only the tiles on the screen, which
 * the browser already has. The tile policy forbids fetching tiles that nobody is
 * viewing. https://operations.osmfoundation.org/policies/tiles/
 */
export async function renderMapImage({ place, view }: MapSelection) {
  const { width, height } = MAP_SIZE;
  const zoom = Math.round(view.zoom);
  const center = project(view.center[0], view.center[1], zoom);
  const left = Math.round(center.x - width / 2);
  const top = Math.round(center.y - height / 2);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new TranslatedError('errors.MAP_IMAGE_FAILED');

  const worldTiles = 2 ** zoom;
  const tiles: Promise<void>[] = [];
  for (
    let x = Math.floor(left / TILE_SIZE);
    x * TILE_SIZE < left + width;
    x++
  ) {
    for (
      let y = Math.max(Math.floor(top / TILE_SIZE), 0);
      y * TILE_SIZE < top + height && y < worldTiles;
      y++
    ) {
      // The world repeats to the east and the west.
      const wrappedX = ((x % worldTiles) + worldTiles) % worldTiles;
      tiles.push(
        loadImage(tileUrl(wrappedX, y, zoom)).then((tile) =>
          context.drawImage(tile, x * TILE_SIZE - left, y * TILE_SIZE - top),
        ),
      );
    }
  }
  await Promise.all(tiles);

  const trace = (ring: Position[]) => {
    ring.forEach(([longitude, latitude], index) => {
      const point = project(latitude, longitude, zoom);
      if (index === 0) context.moveTo(point.x - left, point.y - top);
      else context.lineTo(point.x - left, point.y - top);
    });
    context.closePath();
  };
  context.beginPath();
  place.boundary.forEach((polygon) => polygon.forEach(trace));
  context.fillStyle = OUTLINE.fill;
  context.fill('evenodd');
  context.strokeStyle = OUTLINE.stroke;
  context.lineWidth = OUTLINE.width;
  context.stroke();

  // Part of the image, so it cannot be shown without the credit.
  context.font = '12px system-ui, sans-serif';
  const textWidth = context.measureText(ATTRIBUTION).width;
  context.fillStyle = '#ffffffd9';
  context.fillRect(width - textWidth - 12, height - 20, textWidth + 12, 20);
  context.fillStyle = '#191919';
  context.fillText(ATTRIBUTION, width - textWidth - 6, height - 6);

  return canvas.toDataURL('image/png').split(',')[1];
}

async function loadImage(url: string) {
  const image = new Image();
  // Without CORS, the browser would not let the canvas be read.
  image.crossOrigin = 'anonymous';
  image.src = url;
  try {
    await image.decode();
  } catch (error) {
    throw new TranslatedError('errors.MAP_IMAGE_FAILED', { cause: error });
  }
  return image;
}
