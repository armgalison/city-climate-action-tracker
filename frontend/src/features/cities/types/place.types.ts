/** Longitude, then latitude, as in GeoJSON. */
export type Position = [number, number, ...number[]];

/** A city found in OpenStreetMap. */
export type Place = {
  id: string;
  name: string;
  displayName: string;
  bounds: { south: number; north: number; west: number; east: number };
  /** GeoJSON MultiPolygon coordinates. Empty when the outline is unknown. */
  boundary: Position[][][];
};

/** What the map shows. The center is latitude, then longitude, as in pigeon-maps. */
export type MapView = { center: [number, number]; zoom: number };

export type MapSelection = { place: Place; view: MapView };
