import { z } from 'zod';

const position = z.tuple([z.number(), z.number()]).rest(z.number());
const polygon = z.array(z.array(position));

const resultSchema = z.object({
  osm_type: z.string(),
  osm_id: z.number(),
  name: z.string(),
  display_name: z.string(),
  // South, north, west, east.
  boundingbox: z.tuple([
    z.coerce.number(),
    z.coerce.number(),
    z.coerce.number(),
    z.coerce.number(),
  ]),
  geojson: z
    .discriminatedUnion('type', [
      z.object({ type: z.literal('Polygon'), coordinates: polygon }),
      z.object({
        type: z.literal('MultiPolygon'),
        coordinates: z.array(polygon),
      }),
    ])
    // Some places are only a point or a line.
    .nullish()
    .catch(null),
});

/** Converts the answer of Nominatim's `/search` in the `jsonv2` format. */
export function parsePlaces(answer: unknown) {
  return z.array(resultSchema).parse(answer).map(toPlace);
}

function toPlace(result: z.output<typeof resultSchema>) {
  const [south, north, west, east] = result.boundingbox;
  const { geojson } = result;

  return {
    id: `${result.osm_type}/${result.osm_id}`,
    name: result.name,
    /** With the region and country, to tell equal names apart. */
    displayName: result.display_name,
    bounds: { south, north, west, east },
    /** The outline as GeoJSON MultiPolygon coordinates. Empty when unknown. */
    boundary:
      geojson?.type === 'Polygon'
        ? [geojson.coordinates]
        : (geojson?.coordinates ?? []),
  };
}

export type Place = ReturnType<typeof toPlace>;
