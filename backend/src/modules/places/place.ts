import { ApiProperty } from '@nestjs/swagger';

/** Longitude, then latitude, as in GeoJSON. */
export type Position = [number, number, ...number[]];

export class PlaceBounds {
  @ApiProperty({ example: 34.766 })
  south: number;

  @ApiProperty({ example: 34.893 })
  north: number;

  @ApiProperty({ example: -82.436 })
  west: number;

  @ApiProperty({ example: -82.283 })
  east: number;
}

/** A city found in OpenStreetMap. */
export class Place {
  @ApiProperty({ example: 'relation/193989' })
  id: string;

  @ApiProperty({ example: 'Greenville' })
  name: string;

  @ApiProperty({
    description: 'With the region and country, to tell equal names apart.',
    example: 'Greenville, Greenville County, South Carolina, United States',
  })
  displayName: string;

  @ApiProperty({ type: PlaceBounds })
  bounds: PlaceBounds;

  @ApiProperty({
    description:
      'The outline as GeoJSON MultiPolygon coordinates: polygons, rings, positions. Empty when unknown.',
    type: 'array',
    items: {
      type: 'array',
      items: {
        type: 'array',
        items: { type: 'array', items: { type: 'number' } },
      },
    },
    example: [
      [
        [
          [-82.4, 34.8],
          [-82.3, 34.8],
          [-82.3, 34.9],
          [-82.4, 34.8],
        ],
      ],
    ],
  })
  boundary: Position[][][];
}
