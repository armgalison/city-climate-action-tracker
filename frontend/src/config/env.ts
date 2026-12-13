export const env = {
  /** With {z}, {x} and {y}. The server must send CORS headers, or maps cannot be saved. */
  tileUrl:
    (import.meta.env.VITE_TILE_URL as string | undefined) ||
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
};
